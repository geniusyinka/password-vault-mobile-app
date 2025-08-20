import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar, Alert, ActivityIndicator, Text } from 'react-native';
import { AddPasswordForm } from '../components/AddPasswordForm';
import { VaultService, VaultItem } from '../services/vaultService';
import { router } from 'expo-router';

export const AddEntryScreen: React.FC = () => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const vaultService = VaultService.getInstance();

  const handleSubmit = async (entry: Omit<VaultItem, 'id' | 'created_at' | 'user_id'>) => {
    try {
      setSaving(true);
      setError(null);
      
      const savedEntry = await vaultService.addVaultItem(entry);
      
      if (savedEntry) {
        // Show success message
        Alert.alert(
          'Success',
          'Your password has been securely stored.',
          [
            { 
              text: 'OK', 
              onPress: () => router.replace("/")
            }
          ]
        );
      } else {
        throw new Error('Failed to save password');
      }
    } catch (error) {
      console.error('Failed to add entry:', error);
      setError('Failed to save your password. Please check your connection and try again.');
      Alert.alert(
        'Error',
        'Failed to save your password to the secure vault. Please try again.',
        [{ text: 'OK' }]
      );
      setSaving(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {saving ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Saving to secure vault...</Text>
        </View>
      ) : (
        <View style={styles.content}>
          {error && <Text style={styles.errorText}>{error}</Text>}
          <AddPasswordForm onSubmit={handleSubmit} onCancel={handleCancel} />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
  },
  errorText: {
    color: '#d32f2f',
    backgroundColor: '#ffeded',
    padding: 12,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 4,
    fontSize: 14,
    textAlign: 'center',
  }
}); 