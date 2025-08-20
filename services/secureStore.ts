// services/secureStore.ts
import * as SecureStore from 'expo-secure-store';

const STORAGE_KEY = 'encryption_key';

export async function storeKey(key: string) {
  await SecureStore.setItemAsync(STORAGE_KEY, key);
}

export async function getStoredKey(): Promise<string | null> {
  return await SecureStore.getItemAsync(STORAGE_KEY);
}
