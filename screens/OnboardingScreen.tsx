// screens/OnboardingScreen.tsx
import React, { useState } from 'react';
import { View, TextInput, Button, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { deriveKeyFromPassword } from '../services/authService';
import { storeKey } from '../services/secureStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { router } from 'expo-router';

type RootStackParamList = {
  Vault: undefined;
};

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Vault'>;
};

export default function OnboardingScreen({ navigation }: Props) {
  const [password, setPassword] = useState('');

  const handleSetPassword = async () => {
    if (password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }
    
    const key = await deriveKeyFromPassword(password);
    await storeKey(key);
    
    // Use router instead of navigation
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Secure Manager</Text>
        <Text style={styles.subtitle}>Set your master password to get started</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Enter master password"
          placeholderTextColor="#999"
          secureTextEntry
          onChangeText={setPassword}
          value={password}
          autoCapitalize="none"
        />
        
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleSetPassword}
          disabled={password.length === 0}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
        
        <Text style={styles.securityNote}>
          This password cannot be recovered. Make sure to remember it!
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 24,
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  securityNote: {
    marginTop: 24,
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  }
});
