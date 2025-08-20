# Secure Password Manager API

This directory contains the API modules for the secure password manager, which communicate with the distributed node system for storing and retrieving encrypted credentials.

## Directory Structure

- `index.ts` - Exports all API modules
- `schemas.ts` - API for managing credential schemas across nodes
- `credentials.ts` - API for storing and retrieving credentials
- `nodes.ts` - API for node management and authentication
- `client.ts` - Creates a unified API client
- `middleware.ts` - Provides logging, retry, and error handling
- `utils.ts` - Common API operations and utilities

## Architecture

The API is designed to work with a distributed system of nodes, where each node stores a share of the encrypted password. This architecture ensures that:

1. No single node has access to the complete password
2. Multiple nodes are required to reconstruct the original password
3. The system is resilient to individual node failures

## Usage

```typescript
import { createApiClient, createApiMiddleware, ApiUtils } from '../api';

// Basic usage with middleware (retries and logging)
const api = createApiMiddleware();

// Create a schema on all nodes
await ApiUtils.createCredentialSchema('my-credential-schema');

// Store a credential (will be split and stored across nodes)
await api.credentials.storeCredential('node_a', {
  schema: 'my-credential-schema',
  data: {
    _id: 'credential-123',
    username: 'user@example.com',
    password: 'password-share-1',
    service: 'example.com',
    registered_at: new Date().toISOString(),
  },
});

// Retrieve credentials from nodes
const credentials = await api.credentials.retrieveCredentials('node_a', 'my-credential-schema');
```

## Security Model

This API implements a security model where:

1. Passwords are split into multiple shares
2. Each share is stored on a different node
3. All shares are required to reconstruct the original password
4. Node authentication is performed with JWT tokens

## Error Handling

The middleware provides automatic retries and logging for API operations. All API methods return a response with a `success` property and an optional `error` property.

```typescript
const result = await api.schemas.createSchema('node_a', schemaDefinition);
if (result.success) {
  // Operation succeeded
} else {
  // Handle error: result.error
}
``` 