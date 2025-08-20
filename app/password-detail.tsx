import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, router } from 'expo-router';
import { VaultService, VaultItem } from '../services/vaultService';
import { IconSymbol } from '../components/ui/IconSymbol';

export default function PasswordDetailScreen() {
  const { id } = useLocalSearchParams();
  const [entry, setEntry] = useState<VaultItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [website, setWebsite] = useState('');
  const [notes, setNotes] = useState('');
  
  const vaultService = VaultService.getInstance();
  
  // Load password entry
  useEffect(() => {
    loadEntry();
  }, [id]);
  
  // Reset success message after 3 seconds
  useEffect(() => {
    if (saveSuccess) {
      const timer = setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [saveSuccess]);
  
  const loadEntry = async () => {
    if (!id) return;
    
    setIsLoading(true);
    try {
      const entry = await vaultService.getVaultItemById(id.toString());
      if (entry) {
        setEntry(entry);
        // Initialize form fields
        setTitle(entry.title);
        setUsername(entry.username);
        setPassword(entry.password);
        setWebsite(entry.website || '');
        setNotes(entry.notes || '');
      } else {
        Alert.alert('Error', 'Password entry not found');
        router.back();
      }
    } catch (error) {
      console.error('Failed to load entry:', error);
      Alert.alert('Error', 'Failed to load password details');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleUpdate = async () => {
    if (!id) return;
    
    // Validate required fields
    if (!title || !username || !password) {
      Alert.alert('Error', 'Title, username, and password are required');
      return;
    }
    
    setIsUpdating(true);
    setSaveSuccess(false);
    
    try {
      const updatedEntry: VaultItem = {
        ...entry,
        title,
        username,
        password,
        website,
        notes,
      };
      
      const success = await vaultService.updateVaultItem(updatedEntry);
      if (success) {
        setEntry(updatedEntry);
        setIsEditing(false);
        setSaveSuccess(true);
      } else {
        Alert.alert('Error', 'Failed to update password. Please try again.');
      }
    } catch (error) {
      console.error('Update error:', error);
      
      // Provide more detailed error message
      if (error instanceof Error) {
        Alert.alert('Error', `An error occurred: ${error.message}`);
      } else {
        Alert.alert('Error', 'An unexpected error occurred while updating the password');
      }
    } finally {
      setIsUpdating(false);
    }
  };
  
  const handleDelete = async () => {
    if (!id) return;
    
    Alert.alert(
      'Delete Password',
      'Are you sure you want to delete this password? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              const success = await vaultService.deleteVaultItem(id.toString());
              if (success) {
                Alert.alert('Success', 'Password deleted successfully');
                router.back();
              } else {
                Alert.alert('Error', 'Failed to delete password');
              }
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert('Error', 'An error occurred while deleting the password');
            } finally {
              setIsDeleting(false);
            }
          }
        }
      ]
    );
  };
  
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading password details...</Text>
      </View>
    );
  }
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Password Details</Text>
        <TouchableOpacity 
          onPress={() => isEditing ? handleUpdate() : setIsEditing(true)} 
          style={styles.actionButton}
          disabled={isUpdating || isDeleting}
        >
          {isUpdating ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <Text style={styles.actionButtonText}>{isEditing ? 'Save' : 'Edit'}</Text>
          )}
        </TouchableOpacity>
      </View>
      
      {saveSuccess && (
        <View style={styles.successContainer}>
          <IconSymbol name="checkmark.circle.fill" size={20} color="#34C759" />
          <Text style={styles.successText}>Password updated successfully</Text>
        </View>
      )}
      
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Title */}
        <View style={styles.formGroupRow}>
          <Text style={styles.labelLeft}>Title</Text>
          {isEditing ? (
            <TextInput
              style={styles.inputRight}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter title"
            />
          ) : (
            <Text style={styles.valueRight}>{entry?.title}</Text>
          )}
        </View>
        {/* Username */}
        <View style={styles.formGroupRow}>
          <Text style={styles.labelLeft}>Username</Text>
          {isEditing ? (
            <TextInput
              style={styles.inputRight}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter username"
              autoCapitalize="none"
            />
          ) : (
            <Text style={styles.valueRight}>{entry?.username}</Text>
          )}
        </View>
        {/* Password */}
        <View style={styles.formGroupRow}>
          <Text style={styles.labelLeft}>Password</Text>
          {isEditing ? (
            <TextInput
              style={styles.inputRight}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              secureTextEntry={true}
            />
          ) : (
            <Text style={styles.valueRight}>***</Text>
          )}
        </View>
        {/* Website */}
        <View style={styles.formGroupRow}>
          <Text style={styles.labelLeft}>Website</Text>
          {isEditing ? (
            <TextInput
              style={styles.inputRight}
              value={website}
              onChangeText={setWebsite}
              placeholder="Enter website (optional)"
              autoCapitalize="none"
              keyboardType="url"
            />
          ) : (
            <Text style={styles.valueRight}>{entry?.website || 'Not specified'}</Text>
          )}
        </View>
        {/* Notes */}
        <View style={styles.formGroupRow}>
          <Text style={styles.labelLeft}>Notes</Text>
          {isEditing ? (
            <TextInput
              style={[styles.inputRight, styles.notesInputRight]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Enter notes (optional)"
              multiline={true}
              numberOfLines={4}
            />
          ) : (
            <Text style={styles.valueRight}>{entry?.notes || 'No notes'}</Text>
          )}
        </View>
        
        {!isEditing && (
          <TouchableOpacity 
            style={styles.deleteButton} 
            onPress={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.deleteButtonText}>Delete Password</Text>
            )}
          </TouchableOpacity>
        )}
        
        {isEditing && (
          <TouchableOpacity 
            style={styles.cancelButton} 
            onPress={() => {
              setIsEditing(false);
              // Reset form fields to original values
              if (entry) {
                setTitle(entry.title);
                setUsername(entry.username);
                setPassword(entry.password);
                setWebsite(entry.website || '');
                setNotes(entry.notes || '');
              }
            }}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  backButton: {
    padding: 8,
  },
  actionButton: {
    padding: 8,
  },
  actionButtonText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 16,
    color: '#666666',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  formGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  labelLeft: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
    marginRight: 12,
    textAlign: 'left',
  },
  inputRight: {
    flex: 2,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    textAlign: 'right',
  },
  valueRight: {
    flex: 2,
    fontSize: 16,
    color: '#333333',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    textAlign: 'right',
  },
  notesInputRight: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  cancelButtonText: {
    color: '#333333',
    fontWeight: 'bold',
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F7ED',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#C6E7D1',
  },
  successText: {
    color: '#34C759',
    marginLeft: 8,
    fontWeight: '500',
  },
}); 