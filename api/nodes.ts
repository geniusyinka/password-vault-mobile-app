import { API_CONFIG, NodeName } from '../services/apiConfig';

/**
 * Node information interface
 */
export interface NodeInfo {
  url: string;
  jwt: string;
  status?: 'online' | 'offline' | 'unauthorized';
  version?: string;
}

/**
 * Node API response type
 */
export interface NodeApiResponse {
  success: boolean;
  error?: string;
  nodeInfo?: NodeInfo;
}

/**
 * Creates a node API for node management and authentication
 */
export const createNodeApi = (baseUrls: Record<NodeName, string>, tokens: Record<NodeName, string>) => {
  /**
   * Check if a node is online and authentication is valid
   */
  const checkNodeStatus = async (nodeName: NodeName): Promise<NodeApiResponse> => {
    try {
      const baseUrl = baseUrls[nodeName];
      const token = tokens[nodeName];

      const response = await fetch(`${baseUrl}/api/v1/status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401) {
        return {
          success: false,
          error: 'Authentication failed',
          nodeInfo: {
            url: baseUrl,
            jwt: token,
            status: 'unauthorized',
          },
        };
      }

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP error: ${response.status}`,
          nodeInfo: {
            url: baseUrl,
            jwt: token,
            status: 'offline',
          },
        };
      }

      const data = await response.json();
      
      return {
        success: true,
        nodeInfo: {
          url: baseUrl,
          jwt: token,
          status: 'online',
          version: data.version || 'unknown',
        },
      };
    } catch (error) {
      console.error(`Error checking node ${String(nodeName)} status:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        nodeInfo: {
          url: baseUrls[nodeName],
          jwt: tokens[nodeName],
          status: 'offline',
        },
      };
    }
  };

  /**
   * Check status of all configured nodes
   */
  const checkAllNodesStatus = async (): Promise<Record<NodeName, NodeApiResponse>> => {
    const nodeNames = Object.keys(baseUrls) as NodeName[];
    const statusPromises = nodeNames.map(async (nodeName) => {
      const status = await checkNodeStatus(nodeName);
      return { nodeName, status };
    });

    const results = await Promise.all(statusPromises);
    
    return results.reduce((acc, { nodeName, status }) => {
      acc[nodeName] = status;
      return acc;
    }, {} as Record<NodeName, NodeApiResponse>);
  };

  /**
   * Update token for a node
   */
  const updateNodeToken = (nodeName: NodeName, newToken: string): void => {
    tokens[nodeName] = newToken;
  };

  /**
   * Update URL for a node
   */
  const updateNodeUrl = (nodeName: NodeName, newUrl: string): void => {
    baseUrls[nodeName] = newUrl;
  };

  return {
    checkNodeStatus,
    checkAllNodesStatus,
    updateNodeToken,
    updateNodeUrl,
  };
}; 