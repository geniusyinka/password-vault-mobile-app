import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  Clipboard,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { IconSymbol } from '../components/ui/IconSymbol';
import { VaultItem } from '../services/vaultService';

interface FieldProps {
  label: string;
  value: string;
  isSecret?: boolean;
  canCopy?: boolean;
}

const Field: React.FC<FieldProps> = ({ label, value, isSecret = false, canCopy = true }) => {
  const [hidden, setHidden] = useState(isSecret);
  const [copied, setCopied] = useState(false);

  const toggleVisibility = () => {
    setHidden(!hidden);
  };

  const copyToClipboard = async () => {
    if (!canCopy) return;
    
    await Clipboard.setString(value);
    setCopied(true);
    
    // Reset the copied status after 2 seconds
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.fieldValueContainer}>
        <Text style={styles.fieldValue}>
          {hidden ? '••••••••••••' : value}
        </Text>
        <View style={styles.fieldActions}>
          {isSecret && (
            <TouchableOpacity onPress={toggleVisibility} style={styles.actionButton}>
              <IconSymbol 
                name={hidden ? "eye" : "eye.slash"} 
                size={20} 
                color="#007AFF" 
              />
            </TouchableOpacity>
          )}
          {canCopy && (
            <TouchableOpacity onPress={copyToClipboard} style={styles.actionButton}>
              <IconSymbol 
                name={copied ? "checkmark" : "doc.on.doc"} 
                size={20} 
                color={copied ? "#34C759" : "#007AFF"} 
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

export default function CredentialDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    title: string;
    username: string;
    password: string;
    website: string;
    notes: string;
  }>();
  
  const handleBack = () => {
    router.back();
  };

  const handleEdit = () => {
    // Future feature: edit credential
    Alert.alert('Edit', 'Edit feature coming soon!');
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Credential',
      'Are you sure you want to delete this credential?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            // Future feature: delete credential
            router.back();
          } 
        },
      ]
    );
  };

  // If we don't have the necessary parameters, show loading or go back
  if (!params.title || !params.username || !params.password) {
    setTimeout(() => router.back(), 500);
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.title}>{params.title}</Text>
        <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
          <IconSymbol name="pencil" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Field label="Username" value={params.username} canCopy={true} />
        <Field label="Password" value={params.password} isSecret={true} canCopy={true} />
        {params.website && <Field label="Website" value={params.website} canCopy={true} />}
        {params.notes && <Field label="Notes" value={params.notes} canCopy={true} />}
        
        <View style={styles.dangerZone}>
          <Text style={styles.dangerZoneTitle}>Danger Zone</Text>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <IconSymbol name="trash" size={20} color="#fff" />
            <Text style={styles.deleteButtonText}>Delete Credential</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  editButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  field: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  fieldValueContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  fieldActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  dangerZone: {
    marginTop: 20,
    marginBottom: 40,
  },
  dangerZoneTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginBottom: 12,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
}); 