// DEPRECATED: This service was intended to use Nillion's SecretVault but we're now using in-memory storage only.
// If you want to integrate with SecretVault in the future, follow the official documentation:
// https://docs.nillion.com/build/secret-vault-quickstart

import { VaultEntry } from '../types/VaultEntry';

// This is a placeholder service for future integration with Nillion's SecretVault
export class NillionService {
  private static instance: NillionService;

  private constructor() {
    console.warn('NillionService is currently deprecated, using in-memory storage only.');
  }

  public static getInstance(): NillionService {
    if (!NillionService.instance) {
      NillionService.instance = new NillionService();
    }
    return NillionService.instance;
  }

  // Placeholder methods for future implementation
  async storeEntry(entry: VaultEntry): Promise<string> {
    console.warn('Using in-memory storage only - no SecretVault integration');
    return entry.id;
  }

  async retrieveEntries(): Promise<VaultEntry[]> {
    console.warn('Using in-memory storage only - no SecretVault integration');
    return [];
  }

  async updateEntry(entry: VaultEntry): Promise<void> {
    console.warn('Using in-memory storage only - no SecretVault integration');
  }

  async deleteEntry(recordId: string): Promise<void> {
    console.warn('Using in-memory storage only - no SecretVault integration');
  }
} 