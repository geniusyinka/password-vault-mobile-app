// services/authService.ts
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

// Constants for storing auth state
const AUTH_TOKEN_KEY = 'auth_token';
const USER_DATA_KEY = 'user_data';

// Auth service with singleton pattern
export class AuthService {
  private static instance: AuthService;
  private isAuthenticated: boolean = false;
  private userData: any = null;

  private constructor() {
    // Private constructor for singleton pattern
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // Check if user is authenticated on app start
  public async checkAuthentication(): Promise<boolean> {
    try {
      const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
      const userData = await SecureStore.getItemAsync(USER_DATA_KEY);
      
      if (token && userData) {
        this.isAuthenticated = true;
        this.userData = JSON.parse(userData);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Authentication check failed:', error);
      return false;
    }
  }

  // User login
  public async login(email: string, password: string): Promise<boolean> {
    try {
      // In a real app, send credentials to server and validate
      // For now, we'll just store a dummy token
      const hashedPassword = await this.hashPassword(password);
      
      // Create a basic token (in a real app, this would come from server)
      const token = await Crypto.randomUUID();
      
      // Store user info
      const userData = {
        email,
        name: email.split('@')[0], // Just use part of email as name for demo
        id: await Crypto.randomUUID(),
      };
      
      // Store in secure storage
      await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
      await SecureStore.setItemAsync(USER_DATA_KEY, JSON.stringify(userData));
      
      this.isAuthenticated = true;
      this.userData = userData;
      
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  }

  // User signup
  public async signup(email: string, password: string): Promise<boolean> {
    try {
      // In a real app, send registration to server
      // For demo, we'll just call the login method
      return await this.login(email, password);
    } catch (error) {
      console.error('Signup failed:', error);
      return false;
    }
  }

  // User logout
  public async logout(): Promise<boolean> {
    try {
      // Clear secure storage
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_DATA_KEY);
      
      this.isAuthenticated = false;
      this.userData = null;
      
      return true;
    } catch (error) {
      console.error('Logout failed:', error);
      return false;
    }
  }

  // Get current user data
  public getUserData(): any {
    return this.userData;
  }

  // Check if user is authenticated
  public isUserAuthenticated(): boolean {
    return this.isAuthenticated;
  }

  // Helper method to hash passwords
  private async hashPassword(password: string): Promise<string> {
    const salt = 'static_salt'; // Replace with real, random salt per user in full app
    return await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      password + salt
    );
  }
}
