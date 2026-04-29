import type { Tool, CallToolRequest, CallToolResult } from '@modelcontextprotocol/sdk/types.js';

// Re-export the official CallToolResult type
export type { CallToolResult };

/**
 * Extra data for request handlers
 */
export interface RequestHandlerExtra {
  userId?: string;
  connectionId?: string;
  headers?: Record<string, string>;
}

/**
 * Domain handler interface for organizing tools by functionality
 */
export interface DomainHandler {
  getTools(): Tool[];
  handleCall(
    toolName: string,
    args: Record<string, unknown>,
    extra?: RequestHandlerExtra
  ): Promise<CallToolResult>;
}

/**
 * Navigation state for decision tree
 */
export type NavigationState = 'root' | 'computers' | 'software' | 'deployments' | 'scripts' | 'tenants' | 'maintenance_sessions' | 'tasks';

/**
 * MCP server context
 */
export interface ServerContext {
  currentDomain?: string;
  navigationState: NavigationState;
}