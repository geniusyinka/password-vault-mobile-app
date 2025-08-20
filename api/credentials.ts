import { API_CONFIG, NodeName } from '../services/apiConfig';
import { Credential } from '../services/nodeDbService';

/**
 * Credential API request payload
 */
export interface CredentialPayload {
  schema: string;
  data: Credential;
}

/**
 * Credential API response type
 */
export interface CredentialApiResponse {
  success: boolean;
  error?: string;
  credentials?: Credential[];
}

/**
 * Creates a credential API for storing and retrieving credentials from nodes
 */
export const createCredentialApi = (baseUrls: Record<NodeName, string>, tokens: Record<NodeName, string>) => {
  /**
   * Store a credential on a specific node
   */
  const storeCredential = async (
    nodeName: NodeName,
    payload: CredentialPayload
  ): Promise<CredentialApiResponse> => {
    try {
      const baseUrl = baseUrls[nodeName];
      const token = tokens[nodeName];

      const response = await fetch(`${baseUrl}/api/v1/data/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          schema: payload.schema,
          data: [payload.data],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || `HTTP error: ${response.status}`,
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      console.error(`Error storing credential on node ${String(nodeName)}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  /**
   * Retrieve credentials from a specific node
   */
  const retrieveCredentials = async (
    nodeName: NodeName,
    schemaId: string,
    filter?: Partial<Credential>
  ): Promise<CredentialApiResponse> => {
    try {
      const baseUrl = baseUrls[nodeName];
      const token = tokens[nodeName];

      const response = await fetch(`${baseUrl}/api/v1/data/read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          schema: schemaId,
          filter: filter || {},
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || `HTTP error: ${response.status}`,
        };
      }

      const data = await response.json();
      
      return {
        success: true,
        credentials: data.data || [],
      };
    } catch (error) {
      console.error(`Error retrieving credentials from node ${String(nodeName)}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  /**
   * Get a specific credential by ID from a node
   */
  const getCredentialById = async (
    nodeName: NodeName,
    schemaId: string,
    credentialId: string
  ): Promise<CredentialApiResponse> => {
    try {
      return await retrieveCredentials(nodeName, schemaId, { _id: credentialId });
    } catch (error) {
      console.error(
        `Error getting credential ${credentialId} from node ${String(nodeName)}:`, 
        error
      );
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  /**
   * Delete a credential by ID from a node
   */
  const deleteCredential = async (
    nodeName: NodeName,
    schemaId: string,
    credentialId: string
  ): Promise<CredentialApiResponse> => {
    try {
      const baseUrl = baseUrls[nodeName];
      const token = tokens[nodeName];

      const response = await fetch(`${baseUrl}/api/v1/data/delete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          schema: schemaId,
          filter: { _id: credentialId },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          error: errorData.error || `HTTP error: ${response.status}`,
        };
      }

      return {
        success: true,
      };
    } catch (error) {
      console.error(
        `Error deleting credential ${credentialId} from node ${String(nodeName)}:`, 
        error
      );
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  return {
    storeCredential,
    retrieveCredentials,
    getCredentialById,
    deleteCredential,
  };
}; 