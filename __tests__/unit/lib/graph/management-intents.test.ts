/**
 * Management Intents Tests - TDD
 * 
 * Tests for management intents functions in graph/client.ts
 * Phase 5: Intune Graph API Enhancements
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockGet = vi.fn();
const mockApi = vi.fn(() => ({ get: mockGet }));

// Mock the Graph SDK and credentials, not the module under test, so the
// real functions in lib/graph/client.ts run against a fake Graph client.
vi.mock('@microsoft/microsoft-graph-client', () => ({
  Client: {
    initWithMiddleware: vi.fn(() => ({ api: mockApi })),
  },
}));

vi.mock('@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials', () => ({
  TokenCredentialAuthenticationProvider: vi.fn(),
}));

vi.mock('@azure/identity', () => ({
  ClientSecretCredential: vi.fn(),
}));

process.env.ENTRA_TENANT_ID = 'test-tenant';
process.env.ENTRA_CLIENT_ID = 'test-client';
process.env.ENTRA_CLIENT_SECRET = 'test-secret';

import { getManagementIntents } from '@/lib/graph/client';

describe('getManagementIntents', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch management intents', async () => {
    const mockIntents = [
      { id: 'intent-1', displayName: 'Security Baseline', templateId: 'security' },
      { id: 'intent-2', displayName: 'Device Configuration', templateId: 'config' },
    ];
    mockGet.mockResolvedValue({ value: mockIntents });
    
    const result = await getManagementIntents();
    
    expect(result).toHaveLength(2);
    expect(mockApi).toHaveBeenCalledWith('/deviceManagement/intents');
  });

  it('should return empty array on error', async () => {
    mockGet.mockRejectedValue(new Error('API Error'));
    
    const result = await getManagementIntents();
    
    expect(result).toHaveLength(0);
  });
});
