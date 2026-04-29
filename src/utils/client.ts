// TODO: Replace with real SDK once @wyre-technology/node-immybot is published
// The SDK package couldn't be published due to billing configuration
// import { ImmyBotClient, type ImmyBotConfig } from '@wyre-technology/node-immybot';

import { logger } from './logger.js';

/**
 * Credentials for ImmyBot client
 */
interface Credentials {
  instanceSubdomain: string;
  tenantId: string;
  clientId: string;
  clientSecret: string;
}

/**
 * Mock ImmyBot client for build compatibility
 * TODO: Replace with real implementation when SDK is available
 */
class MockImmyBotClient {
  computers: any = {
    list: async () => [],
    get: async () => ({}),
    search: async () => [],
    getInventory: async () => [],
    create: async () => ({}),
    getDeployments: async () => [],
    triggerCheckIn: async () => {}
  };
  software: any = {
    list: async () => [],
    listGlobal: async () => [],
    get: async () => ({}),
    search: async () => [],
    listVersions: async () => [],
    getLatestVersion: async () => ({}),
    getCategories: async () => [],
    getPublishers: async () => [],
    getInstallationStats: async () => ({})
  };
  deployments: any = {
    list: async () => [],
    get: async () => ({}),
    create: async () => ({}),
    update: async () => ({}),
    delete: async () => {},
    targetComputer: async () => ({}),
    targetTenant: async () => ({}),
    getForComputer: async () => [],
    getForTenant: async () => [],
    getForSoftware: async () => [],
    setStatus: async () => ({}),
    getComplianceStatus: async () => ({}),
    trigger: async () => {}
  };
  scripts: any = {
    list: async () => [],
    get: async () => ({}),
    search: async () => [],
    create: async () => ({}),
    update: async () => ({}),
    delete: async () => {},
    executeOnComputer: async () => ({}),
    getExecutionResults: async () => [],
    getExecutionResult: async () => ({}),
    cancelExecution: async () => {},
    getCategories: async () => [],
    validateSyntax: async () => ({ valid: true }),
    getExecutionHistoryForComputer: async () => [],
    listGlobal: async () => [],
    clone: async () => ({})
  };
  tenants: any = {
    list: async () => [],
    get: async () => ({}),
    search: async () => [],
    create: async () => ({}),
    update: async () => ({}),
    delete: async () => {},
    getStats: async () => ({}),
    getComputers: async () => [],
    getDeployments: async () => [],
    getMaintenanceSessions: async () => [],
    setStatus: async () => ({}),
    getComplianceDashboard: async () => ({}),
    getSoftwareInventory: async () => [],
    updateMaintenanceWindows: async () => ({}),
    exportConfiguration: async () => ({})
  };
  maintenanceSessions: any = {
    list: async () => [],
    get: async () => ({}),
    start: async () => ({}),
    control: async () => ({}),
    cancel: async () => ({}),
    pause: async () => ({}),
    resume: async () => ({}),
    getLogs: async () => [],
    getResults: async () => [],
    getActive: async () => [],
    getForComputer: async () => [],
    getForTenant: async () => [],
    getSummary: async () => ({}),
    schedule: async () => ({}),
    getNextScheduled: async () => null,
    startForTenant: async () => [],
    getMetrics: async () => ({})
  };
  tasks: any = {
    list: async () => [],
    get: async () => ({}),
    create: async () => ({}),
    control: async () => ({}),
    cancel: async () => ({}),
    retry: async () => ({}),
    getRunning: async () => [],
    getQueued: async () => [],
    getFailed: async () => [],
    getForComputer: async () => [],
    getForTenant: async () => [],
    getByType: async () => [],
    getQueueStats: async () => ({}),
    getHistory: async () => [],
    getChildTasks: async () => [],
    getDependencies: async () => ({ dependsOn: [], dependents: [] }),
    bulkCancel: async () => [],
    getMetrics: async () => ({}),
    getLogs: async () => [],
    getEstimatedCompletion: async () => ({})
  };

  constructor(config: any) {
    logger.info('Mock ImmyBot client created - no real API calls will be made');
  }

  async testConnection(): Promise<{ connected: boolean; authenticated: boolean }> {
    logger.warn('Mock client: testConnection called - returning mock success');
    return { connected: true, authenticated: true };
  }
}

/**
 * Client singleton with credential management for gateway mode
 */
let _client: MockImmyBotClient | null = null;
let _credentials: Credentials | null = null;

/**
 * Get credentials from environment variables or headers (gateway mode)
 */
function getCredentials(): Credentials | null {
  const isGatewayMode = process.env.AUTH_MODE === 'gateway';

  if (isGatewayMode) {
    // In gateway mode, credentials come from injected headers
    const instanceSubdomain = process.env.X_IMMYBOT_INSTANCE_SUBDOMAIN;
    const tenantId = process.env.X_IMMYBOT_TENANT_ID;
    const clientId = process.env.X_IMMYBOT_CLIENT_ID;
    const clientSecret = process.env.X_IMMYBOT_CLIENT_SECRET;

    if (!instanceSubdomain || !tenantId || !clientId || !clientSecret) {
      logger.debug('Gateway mode: Missing credentials in environment', {
        hasInstanceSubdomain: !!instanceSubdomain,
        hasTenantId: !!tenantId,
        hasClientId: !!clientId,
        hasClientSecret: !!clientSecret,
      });
      return null;
    }

    return {
      instanceSubdomain,
      tenantId,
      clientId,
      clientSecret,
    };
  } else {
    // Direct mode: credentials from environment
    const instanceSubdomain = process.env.IMMYBOT_INSTANCE_SUBDOMAIN;
    const tenantId = process.env.IMMYBOT_TENANT_ID;
    const clientId = process.env.IMMYBOT_CLIENT_ID;
    const clientSecret = process.env.IMMYBOT_CLIENT_SECRET;

    if (!instanceSubdomain || !tenantId || !clientId || !clientSecret) {
      logger.warn('Direct mode: Missing ImmyBot credentials in environment');
      return null;
    }

    return {
      instanceSubdomain,
      tenantId,
      clientId,
      clientSecret,
    };
  }
}

/**
 * Get ImmyBot client instance
 * Automatically handles credential changes in gateway mode
 */
export async function getClient(): Promise<MockImmyBotClient> {
  const creds = getCredentials();
  if (!creds) {
    throw new Error('No ImmyBot credentials configured. In gateway mode, ensure headers are set. In direct mode, set environment variables.');
  }

  // Invalidate cache if credentials changed (important for gateway mode)
  if (_client && _credentials) {
    const credsChanged =
      creds.instanceSubdomain !== _credentials.instanceSubdomain ||
      creds.tenantId !== _credentials.tenantId ||
      creds.clientId !== _credentials.clientId ||
      creds.clientSecret !== _credentials.clientSecret;

    if (credsChanged) {
      logger.debug('Credentials changed, invalidating client cache');
      _client = null;
      _credentials = null;
    }
  }

  // Create new client if needed
  if (!_client) {
    logger.debug('Creating new ImmyBot client', {
      instanceSubdomain: creds.instanceSubdomain,
      tenantId: creds.tenantId,
      clientId: creds.clientId.substring(0, 8) + '...',
    });

    const config = {
      instanceSubdomain: creds.instanceSubdomain,
      tenantId: creds.tenantId,
      clientId: creds.clientId,
      clientSecret: creds.clientSecret,
      timeout: 30000,
      userAgent: 'wyre-immybot-mcp/1.0',
    };

    _client = new MockImmyBotClient(config);
    _credentials = creds;
  }

  return _client;
}

/**
 * Reset client cache (useful for testing or manual invalidation)
 */
export function resetClient(): void {
  logger.debug('Resetting ImmyBot client cache');
  _client = null;
  _credentials = null;
}

/**
 * Test client connectivity
 */
export async function testConnection(): Promise<boolean> {
  try {
    const client = await getClient();
    const result = await client.testConnection();
    return result.connected && result.authenticated;
  } catch (error) {
    logger.error('Connection test failed', { error });
    return false;
  }
}