// DEPRECATED: This configuration was intended for Nillion's SecretVault integration
// It is kept here for reference only. We've switched to in-memory storage instead.
// If you want to integrate with SecretVault in the future, follow the official documentation:
// https://docs.nillion.com/build/secret-vault-quickstart

// Placeholder configuration for future integration
export const orgConfig = {
  orgCredentials: {
    secretKey: 'your-secret-key-here',
    orgDid: 'your-org-did-here',
  },
  nodes: [
    {
      url: 'https://example-node.nillion.network',
      did: 'example-node-did',
    }
  ],
};

export const SCHEMA_ID = 'your-schema-id-here'; 