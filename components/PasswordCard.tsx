import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { VaultItem } from '../services/vaultService';
import { IconSymbol } from './ui/IconSymbol';

interface PasswordCardProps {
  entry: VaultItem;
  onPress: () => void;
}

export const PasswordCard: React.FC<PasswordCardProps> = ({ entry, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.content}>
        <Text style={styles.title}>{entry.title}</Text>
        <Text style={styles.username}>{entry.username}</Text>
        {entry.website && (
          <Text style={styles.website}>{entry.website}</Text>
        )}
      </View>
      <View style={styles.chevronContainer}>
        <IconSymbol name="chevron.right" size={16} color="#C0C0C0" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  username: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  website: {
    fontSize: 12,
    color: '#999',
  },
  chevronContainer: {
    justifyContent: 'center',
    paddingLeft: 8,
  },
}); 