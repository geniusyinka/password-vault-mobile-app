import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, TouchableOpacity, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

function FloatingAddButton() {
  const handlePress = () => {
    router.push('/add-entry');
  };

  return (
    <TouchableOpacity style={styles.addButton} onPress={handlePress} activeOpacity={0.8}>
      <IconSymbol size={24} name="plus" color="#FFFFFF" />
    </TouchableOpacity>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <View style={styles.container}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarBackground: TabBarBackground,
          tabBarStyle: {
            backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#ffffff',
            borderTopColor: colorScheme === 'dark' ? '#38383A' : '#e0e0e0',
            height: 80,
            paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          },
        }}>
        <Tabs.Screen
          name="VaultScreen"
          options={{
            title: 'Vault',
            tabBarIcon: ({ color }) => <IconSymbol size={28} name="lock.fill" color={color} />,
          }}
        />
        <Tabs.Screen
          name="SettingsScreen"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color }) => <IconSymbol size={28} name="gear" color={color} />,
          }}
        />
      </Tabs>
      <FloatingAddButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 100, // Positioned above the tab bar
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 999, // Ensure it's above other elements
  },
});
