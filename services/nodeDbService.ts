import { API_CONFIG, NodeName } from './apiConfig';

export interface Credential {
  _id: string;
  username: string;
  password: string;
  service: string;
  registered_at: string;
}

interface CredentialPayload {
  schema: string;
  data: Credential;
}

interface NodeResponse<T> {
  data?: T;
  error?: string;
}

/**
 * Creates an API for interacting with the distributed database nodes
 */
export const createNodeDbService = (config = API_CONFIG.nodes) => {
  /**
   * Upload a credential to a specific node
   */
  const uploadCredential = async (
    nodeName: NodeName,
    credentialData: CredentialPayload
  ): Promise<boolean> => {
    const node = config[nodeName];

    try {
      const response = await fetch(`${node.url}/api/v1/data/create`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${node.jwt}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          schema: credentialData.schema,
          data: [credentialData.data],
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error(`Error creating credential in ${String(nodeName)}:`, error);
      return false;
    }
  };

  /**
   * Retrieve credentials from a specific node
   */
  const retrieveCredentials = async (
    nodeName: NodeName,
    schema: string,
    service?: string
  ): Promise<Credential[]> => {
    const node = config[nodeName];

    try {
      // Build filter if service is provided
      const filter = service ? { service } : {};

      const response = await fetch(`${node.url}/api/v1/data/read`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${node.jwt}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          schema,
          filter,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = (await response.json()) as NodeResponse<Credential[]>;
      return result.data || [];
    } catch (error) {
      console.error(`Error reading credentials from ${nodeName}:`, error);
      return [];
    }
  };

  /**
   * Create a schema on a specific node
   */
  const createSchema = async (nodeName: NodeName, schemaId: string): Promise<boolean> => {
    const node = config[nodeName];

    try {
      const response = await fetch(`${node.url}/api/v1/schemas`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${node.jwt}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: schemaId,
          fields: {
            _id: { type: 'string', required: true },
            username: { type: 'string', required: true },
            password: { type: 'string', required: true },
            service: { type: 'string', required: true },
            registered_at: { type: 'string', required: true },
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error(`Error creating schema in ${String(nodeName)}:`, error);
      return false;
    }
  };

  /**
   * Get all schemas from a specific node
   */
  const getSchemas = async (nodeName: NodeName): Promise<any[]> => {
    const node = config[nodeName];

    try {
      const response = await fetch(`${node.url}/api/v1/schemas`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${node.jwt}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.data || [];
    } catch (error) {
      console.error(`Error getting schemas from ${nodeName}:`, error);
      return [];
    }
  };

  return {
    uploadCredential,
    retrieveCredentials,
    createSchema,
    getSchemas,
    config,
    numNodes: API_CONFIG.numNodes,
    schemaId: API_CONFIG.schemaId,
  };
}; 