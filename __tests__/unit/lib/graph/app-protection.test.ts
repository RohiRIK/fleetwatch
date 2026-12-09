/**
 * App Protection Policies Tests - TDD
 * 
 * Tests for app protection policy functions in graph/client.ts
 * Phase 3: Intune Graph API Enhancements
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

import { getAppProtectionPolicies, getAppProtectionPolicy } from '@/lib/graph/client';

describe('getAppProtectionPolicies', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch all app protection policies', async () => {
    const mockPolicies = [
      { id: 'policy-1', displayName: 'iOS Policy', platform: 'ios' },
      { id: 'policy-2', displayName: 'Android Policy', platform: 'android' },
    ];
    mockGet.mockResolvedValue({ value: mockPolicies });
    
    const result = await getAppProtectionPolicies();
    
    expect(result).toHaveLength(2);
    expect(result[0].displayName).toBe('iOS Policy');
    expect(mockApi).toHaveBeenCalledWith('/deviceAppManagement/iosManagedAppProtections');
  });

  it('should return empty array on error', async () => {
    mockGet.mockRejectedValue(new Error('API Error'));
    
    const result = await getAppProtectionPolicies();
    
    expect(result).toHaveLength(0);
  });
});

describe('getAppProtectionPolicy', () => {
  it('should fetch single policy by ID', async () => {
    const mockPolicy = { id: 'policy-1', displayName: 'iOS Policy' };
    mockGet.mockResolvedValue(mockPolicy);
    
    const result = await getAppProtectionPolicy('policy-1');
    
    expect(result.displayName).toBe('iOS Policy');
    expect(mockApi).toHaveBeenCalledWith('/deviceAppManagement/iosManagedAppProtections/policy-1');
  });

  it('should return null on error', async () => {
    mockGet.mockRejectedValue(new Error('Not found'));
    
    const result = await getAppProtectionPolicy('invalid-id');
    
    expect(result).toBeNull();
  });
});
