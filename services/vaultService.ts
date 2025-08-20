import { supabase } from '../libs/supabase';
import * as Crypto from 'expo-crypto';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define API base URL based on environment
// For iOS simulator, localhost is accessible at localhost
// For Android emulator, localhost is accessible at 10.0.2.2
// For physical devices, we need to use the actual IP address or domain
const getApiBaseUrl = () => {
  const prodUrl = Constants.expoConfig?.extra?.apiUrl;
  
  if (prodUrl) return prodUrl;
  
  if (__DEV__) {
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:3001/api';
    } else {
      return 'http://127.0.0.1:3001/api';
    }
  } else {
    // Default to production URL if available, or fall back to localhost
    return prodUrl || 'http://127.0.0.1:3001/api';
  }
};

const API_BASE_URL = getApiBaseUrl();

// Types for vault items
export interface VaultItem {
  id?: string;
  title: string;
  username: string;
  password: string;
  website?: string;
  notes?: string;
  created_at?: string;
  user_id?: string;
}

// User keypair storage
interface UserKeypair {
  did: string;
  privateKey: string;
  publicKey: string;
}

export class VaultService {
  private static instance: VaultService;
  private userKeypair: UserKeypair | null = null;

  private constructor() {
    // Private constructor for singleton pattern
  }

  public static getInstance(): VaultService {
    if (!VaultService.instance) {
      VaultService.instance = new VaultService();
    }
    return VaultService.instance;
  }

  // Initialize or get user keypair
  private async getUserKeypair(): Promise<UserKeypair> {
    if (this.userKeypair) {
      return this.userKeypair;
    }

    // Try to get from storage first
    const storedKeypair = await AsyncStorage.getItem('userKeypair');
    if (storedKeypair) {
      this.userKeypair = JSON.parse(storedKeypair);
      return this.userKeypair!;
    }

    // Create new user keypair
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to create user keypair');
    }

    const keypair = await response.json();
    this.userKeypair = keypair;
    
    // Store for future use
    await AsyncStorage.setItem('userKeypair', JSON.stringify(keypair));
    
    return keypair;
  }

  // Utility method for making API requests to the new server
  private async apiRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    console.log(`API Request: ${options.method || 'GET'} ${url}`);
    if (options.body) {
      console.log('Request Body:', options.body);
    }
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
      
      const responseData = await response.json().catch(() => ({}));
      
      if (!response.ok) {
        console.log('API Error Response:', responseData);
        throw new Error(responseData.error || `API request failed with status ${response.status}`);
      }
      
      console.log('API Response:', responseData);
      return responseData;
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // Get all vault items for the current user
  public async getVaultItems(): Promise<VaultItem[]> {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      if (!user?.user) {
        throw new Error('User not authenticated');
      }

      // Get user keypair
      const keypair = await this.getUserKeypair();

      // Get all passwords for this user
      // Note: The new API doesn't have a bulk read endpoint, so we'll need to implement
      // a different approach. For now, we'll return an empty array and implement
      // individual password retrieval as needed.
      
      // TODO: Implement bulk password retrieval when the API supports it
      // For now, we'll store password IDs in Supabase and retrieve them individually
      
      const { data: passwordRefs, error } = await supabase
        .from('vault_references')
        .select('*')
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching password references:', error.message);
        throw error;
      }

      if (!passwordRefs || passwordRefs.length === 0) {
        return [];
      }

      // Fetch each password individually
      const vaultItems: VaultItem[] = [];
      
      for (const ref of passwordRefs) {
        try {
          const result = await this.apiRequest(`/passwords/${ref.secret_id}`, {
            method: 'GET',
            headers: {
              'x-user-private-key': keypair.privateKey,
            },
          });
          
          // The server returns password data directly, not wrapped in a data object
          const passwordData = result;
          
          vaultItems.push({
            id: ref.id,
            title: passwordData.title || '',
            username: passwordData.username || '',
            password: passwordData.password || '',
            website: passwordData.website || '',
            notes: passwordData.notes || '',
            created_at: ref.created_at,
            user_id: ref.user_id
          });
        } catch (error) {
          console.error(`Failed to fetch password ${ref.secret_id}:`, error);
          // Continue with other passwords
        }
      }

      return vaultItems;
    } catch (error) {
      console.error('Failed to get vault items:', error);
      return [];
    }
  }

  // Add a new vault item
  public async addVaultItem(item: VaultItem): Promise<VaultItem | null> {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      if (!user?.user) {
        throw new Error('User not authenticated');
      }

      // Get user keypair
      const keypair = await this.getUserKeypair();

      // Send data to the new API
      const result = await this.apiRequest('/passwords', {
        method: 'POST',
        body: JSON.stringify({
          userPrivateKey: keypair.privateKey,
          website: item.website || '',
          username: item.username,
          password: item.password,
          title: item.title,
          notes: item.notes || '',
        }),
      });
      
      console.log('Server response for password creation:', result);
      
      // Try to extract password ID from various possible response formats
      let passwordId = result.passwordId || result.id || result._id || result.password_id;
      
      if (!passwordId) {
        console.error('No password ID found in server response:', result);
        throw new Error('Failed to get password ID from server response');
      }
      
      console.log('Extracted password ID:', passwordId);
      
      // Create reference in Supabase linking user to the password entry
      const insertData = {
        title: item.title,
        user_id: user.user.id,
        secret_id: passwordId,
      };
      
      console.log('Attempting to insert into Supabase:', insertData);
      
      // First, let's test if we can query the table to make sure it exists
      try {
        const { data: testData, error: testError } = await supabase
          .from('vault_references')
          .select('count')
          .limit(1);
        
        console.log('Test query result:', { testData, testError });
      } catch (testErr) {
        console.error('Test query failed:', testErr);
      }
      
      const { data, error } = await supabase
        .from('vault_references')
        .insert([insertData])
        .select();

      console.log('Supabase insert response:', { data, error });

      if (error) {
        console.error('Error adding password reference:', error.message);
        console.error('Supabase error details:', error);
        console.error('Error code:', error.code);
        console.error('Error hint:', error.hint);
        console.error('Error details:', error.details);
        throw error;
      }

      if (!data || data.length === 0) {
        console.error('No data returned from Supabase insert');
        throw new Error('No data returned from Supabase insert');
      }

      // Get the first (and should be only) item from the array
      const insertedData = data[0];
      console.log('Successfully created password reference:', insertedData);

      // Return the full item with ID
      return {
        ...item,
        id: insertedData.id,
        created_at: insertedData.created_at,
        user_id: user.user.id,
      };
    } catch (error) {
      console.error('Failed to add vault item:', error);
      return null;
    }
  }

  // Update an existing vault item
  public async updateVaultItem(item: VaultItem): Promise<boolean> {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      if (!user?.user || !item.id) {
        throw new Error('User not authenticated or item ID not provided');
      }

      // Get user keypair
      const keypair = await this.getUserKeypair();

      // Get the reference from Supabase
      const { data: reference, error: refError } = await supabase
        .from('vault_references')
        .select('*')
        .eq('id', item.id)
        .eq('user_id', user.user.id)
        .single();

      if (refError || !reference) {
        console.error('Error getting password reference:', refError?.message);
        throw refError || new Error('Reference not found');
      }

      // Update the password using the new API
      await this.apiRequest(`/passwords/${reference.secret_id}`, {
        method: 'PUT',
        body: JSON.stringify({
          userPrivateKey: keypair.privateKey,
          website: item.website || '',
          username: item.username,
          password: item.password,
          title: item.title,
          notes: item.notes || '',
        }),
      });
      
      // Update reference in Supabase (title may have changed)
      const { error: updateError } = await supabase
        .from('vault_references')
        .update({ title: item.title })
        .eq('id', item.id)
        .eq('user_id', user.user.id);

      if (updateError) {
        console.error('Error updating password reference:', updateError.message);
        throw updateError;
      }

      return true;
    } catch (error) {
      console.error('Failed to update vault item:', error);
      return false;
    }
  }

  // Get a vault item by ID
  public async getVaultItemById(itemId: string): Promise<VaultItem | null> {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      if (!user?.user) {
        throw new Error('User not authenticated');
      }

      // Get user keypair
      const keypair = await this.getUserKeypair();

      // Get reference from Supabase
      const { data: reference, error: refError } = await supabase
        .from('vault_references')
        .select('*')
        .eq('id', itemId)
        .eq('user_id', user.user.id)
        .single();

      if (refError || !reference) {
        console.error('Error getting password reference:', refError?.message);
        return null;
      }

      // Get detailed data from the new API
      const result = await this.apiRequest(`/passwords/${reference.secret_id}`, {
        method: 'GET',
        headers: {
          'x-user-private-key': keypair.privateKey,
        },
      });
      
      if (!result) {
        return null;
      }

      // Convert to VaultItem format
      return {
        id: reference.id,
        title: result.title || '',
        username: result.username || '',
        password: result.password || '',
        website: result.website || '',
        notes: result.notes || '',
        created_at: reference.created_at,
        user_id: reference.user_id
      };
    } catch (error) {
      console.error('Failed to get vault item by ID:', error);
      return null;
    }
  }

  // Delete a vault item
  public async deleteVaultItem(itemId: string): Promise<boolean> {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      if (!user?.user) {
        throw new Error('User not authenticated');
      }

      // Get user keypair
      const keypair = await this.getUserKeypair();

      // Get reference from Supabase
      const { data: reference, error: refError } = await supabase
        .from('vault_references')
        .select('*')
        .eq('id', itemId)
        .eq('user_id', user.user.id)
        .single();

      if (refError || !reference) {
        console.error('Error getting password reference:', refError?.message);
        return false;
      }

      // Delete from the new API
      await this.apiRequest(`/passwords/${reference.secret_id}`, {
        method: 'DELETE',
        headers: {
          'x-user-private-key': keypair.privateKey,
        },
      });

      // Delete reference from Supabase
      const { error: deleteError } = await supabase
        .from('vault_references')
        .delete()
        .eq('id', itemId)
        .eq('user_id', user.user.id);

      if (deleteError) {
        console.error('Error deleting password reference:', deleteError.message);
        throw deleteError;
      }

      return true;
    } catch (error) {
      console.error('Failed to delete vault item:', error);
      return false;
    }
  }

  // Clear user keypair (for logout)
  public async clearUserKeypair(): Promise<void> {
    this.userKeypair = null;
    await AsyncStorage.removeItem('userKeypair');
  }
} 