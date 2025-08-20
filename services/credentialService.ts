import { v4 as uuidv4 } from 'uuid';
import { API_CONFIG, NodeName } from './apiConfig';
import { createEncryptionService, EncryptionConfig } from './encryptionService';
import { createNodeDbService, Credential } from './nodeDbService';

export interface CredentialCreateRequest {
  service: string;
  username: string;
  password: string;
}

export interface CredentialResponse {
  id?: string;
  success: boolean;
  error?: string;
}

export interface GetCredentialsResponse {
  credentials: Array<{
    service: string;
    username: string;
    password: string;
    registered_at?: string;
  }>;
  error?: string;
}

/**
 * Create a credential service for handling secure credential operations
 */
export const createCredentialService = () => {
  const nodeDb = createNodeDbService();
  const nodeNames = Object.keys(API_CONFIG.nodes) as NodeName[];
  let encryptionService: Awaited<ReturnType<typeof createEncryptionService>> | null = null;

  // Initialize encryption service
  const initializeEncryption = async () => {
    if (!encryptionService) {
      const config: EncryptionConfig = {
        nodes: API_CONFIG.numNodes,
        operations: { store: true },
      };
      encryptionService = await createEncryptionService(config);
    }
    return encryptionService;
  };

  /**
   * Create schemas on all nodes
   */
  const createSchemas = async (): Promise<boolean> => {
    try {
      const results = await Promise.all(
        nodeNames.map((node) => nodeDb.createSchema(node, API_CONFIG.schemaId))
      );
      return results.every(Boolean);
    } catch (error) {
      console.error('Error creating schemas:', error);
      return false;
    }
  };

  /**
   * Get schemas from all nodes
   */
  const getSchemas = async (): Promise<any[][]> => {
    try {
      const results = await Promise.all(
        nodeNames.map((node) => nodeDb.getSchemas(node))
      );
      return results;
    } catch (error) {
      console.error('Error getting schemas:', error);
      return [];
    }
  };

  /**
   * Create a credential across all nodes
   */
  const createCredential = async (data: CredentialCreateRequest): Promise<CredentialResponse> => {
    try {
      const encryption = await initializeEncryption();
      
      // Encrypt password into shares
      const encryptedShares = await encryption.encryptPassword(data.password);
      
      // Generate unique ID for the credential
      const credId = uuidv4();
      
      // Create a timestamp for registration
      const registeredAt = new Date().toISOString();
      
      // Upload to each node with its corresponding share
      const results = await Promise.all(
        nodeNames.map((node, index) =>
          nodeDb.uploadCredential(node, {
            schema: API_CONFIG.schemaId,
            data: {
              _id: credId,
              username: data.username,
              password: encryptedShares[index],
              service: data.service,
              registered_at: registeredAt,
            },
          })
        )
      );
      
      // Check if all uploads were successful
      if (results.every(Boolean)) {
        return { id: credId, success: true };
      } else {
        return { 
          success: false, 
          error: 'Failed to store credential on all nodes. Some data may be inconsistent.' 
        };
      }
    } catch (error) {
      console.error('Error creating credential:', error);
      return { 
        success: false, 
        error: `Failed to create credential: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  };

  /**
   * Get credentials for a specific service
   */
  const getCredentials = async (service: string): Promise<GetCredentialsResponse> => {
    try {
      const encryption = await initializeEncryption();
      
      // Fetch credentials from all nodes
      const credentialPromises = nodeNames.map((node) =>
        nodeDb.retrieveCredentials(node, API_CONFIG.schemaId, service)
      );
      
      const allCredentialsArrays = await Promise.all(credentialPromises);
      const allCredentials = allCredentialsArrays.flat();
      
      // Group credentials by ID
      const credentialMap = new Map<
        string,
        { 
          username: string; 
          service: string;
          registered_at: string;
          shares: string[];
        }
      >();
      
      for (const cred of allCredentials) {
        if (!credentialMap.has(cred._id)) {
          credentialMap.set(cred._id, {
            username: cred.username,
            service: cred.service,
            registered_at: cred.registered_at,
            shares: [],
          });
        }
        credentialMap.get(cred._id)!.shares.push(cred.password);
      }
      
      // Decrypt credentials where we have enough shares
      const decryptedCredentials: Array<{
        service: string;
        username: string;
        password: string;
        registered_at: string;
      }> = [];
      
      for (const [id, cred] of credentialMap.entries()) {
        if (cred.shares.length === API_CONFIG.numNodes) {
          try {
            const password = await encryption.decryptPassword(cred.shares);
            decryptedCredentials.push({
              service: cred.service,
              username: cred.username,
              password,
              registered_at: cred.registered_at,
            });
          } catch (error) {
            console.error(`Failed to decrypt credential ${id}:`, error);
          }
        } else {
          console.warn(
            `Incomplete shares for credential ${id}: expected ${API_CONFIG.numNodes}, got ${cred.shares.length}`
          );
        }
      }
      
      return { credentials: decryptedCredentials };
    } catch (error) {
      console.error('Error retrieving credentials:', error);
      return { 
        credentials: [], 
        error: `Failed to retrieve credentials: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  };

  return {
    createSchemas,
    getSchemas,
    createCredential,
    getCredentials,
  };
}; 