import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import { createCredentialService, GetCredentialsResponse } from '../services/credentialService';

type StoredCredential = {
  service: string;
  username: string;
  password: string;
  registered_at?: string;
};

export const CredentialManagerScreen: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [service, setService] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [searchService, setSearchService] = useState('');
  const [storedCredentials, setStoredCredentials] = useState<StoredCredential[]>([]);
  const [schemaCreated, setSchemaCreated] = useState(false);
  
  // Initialize the credential service
  const credentialService = createCredentialService();
  
  // Create schema on all nodes
  const handleCreateSchema = async () => {
    try {
      setIsLoading(true);
      const success = await credentialService.createSchemas();
      setSchemaCreated(success);
      
      if (success) {
        Alert.alert('Success', 'Schema created successfully');
      } else {
        Alert.alert('Error', 'Failed to create schema on all nodes');
      }
    } catch (error) {
      console.error('Error creating schema:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  // List all schemas
  const handleListSchemas = async () => {
    try {
      setIsLoading(true);
      const schemas = await credentialService.getSchemas();
      console.log('Schemas:', schemas);
      Alert.alert('Success', `Retrieved schemas from ${schemas.length} nodes`);
    } catch (error) {
      console.error('Error listing schemas:', error);
      Alert.alert('Error', 'Failed to list schemas');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Create a new credential
  const handleCreateCredential = async () => {
    if (!service || !username || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    
    try {
      setIsLoading(true);
      const response = await credentialService.createCredential({
        service,
        username,
        password,
      });
      
      if (response.success) {
        Alert.alert('Success', `Credential created with ID: ${response.id}`);
        setService('');
        setUsername('');
        setPassword('');
      } else {
        Alert.alert('Error', response.error || 'Failed to create credential');
      }
    } catch (error) {
      console.error('Error creating credential:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Get credentials for a service
  const handleGetCredentials = async () => {
    if (!searchService) {
      Alert.alert('Error', 'Please enter a service name to search');
      return;
    }
    
    try {
      setIsLoading(true);
      const response = await credentialService.getCredentials(searchService);
      
      if (response.error) {
        Alert.alert('Error', response.error);
      } else {
        setStoredCredentials(response.credentials);
      }
    } catch (error) {
      console.error('Error getting credentials:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Render a credential item
  const renderCredentialItem = ({ item }: { item: StoredCredential }) => (
    <View style={styles.credentialItem}>
      <Text style={styles.credentialTitle}>{item.service}</Text>
      <Text>Username: {item.username}</Text>
      <Text>Password: {item.password}</Text>
      {item.registered_at && (
        <Text style={styles.dateText}>
          Registered: {new Date(item.registered_at).toLocaleString()}
        </Text>
      )}
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Secure Credential Manager</Text>
      
      {/* Schema Management Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Schema Management</Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleCreateSchema}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Create Schema</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleListSchemas}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>List Schemas</Text>
          </TouchableOpacity>
        </View>
        {schemaCreated && (
          <Text style={styles.successText}>Schema created successfully!</Text>
        )}
      </View>
      
      {/* Create Credential Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Create Credential</Text>
        <TextInput
          style={styles.input}
          placeholder="Service (e.g., Netflix)"
          value={service}
          onChangeText={setService}
        />
        <TextInput
          style={styles.input}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity
          style={[styles.button, styles.primaryButton, styles.fullWidth]}
          onPress={handleCreateCredential}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>Save Credential</Text>
        </TouchableOpacity>
      </View>
      
      {/* Get Credentials Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Find Credentials</Text>
        <View style={styles.searchContainer}>
          <TextInput
            style={[styles.input, styles.searchInput]}
            placeholder="Service name"
            value={searchService}
            onChangeText={setSearchService}
          />
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleGetCredentials}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Search</Text>
          </TouchableOpacity>
        </View>
        
        {storedCredentials.length > 0 ? (
          <FlatList
            data={storedCredentials}
            renderItem={renderCredentialItem}
            keyExtractor={(item, index) => `${item.service}-${item.username}-${index}`}
            style={styles.list}
          />
        ) : (
          <Text style={styles.emptyText}>No credentials found.</Text>
        )}
      </View>
      
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 120,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#4CAF50',
  },
  fullWidth: {
    width: '100%',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginRight: 8,
    marginBottom: 0,
  },
  list: {
    maxHeight: 300,
  },
  credentialItem: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    marginVertical: 4,
    borderRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  credentialTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 16,
  },
  successText: {
    color: '#4CAF50',
    marginTop: 8,
    fontWeight: 'bold',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
}); 