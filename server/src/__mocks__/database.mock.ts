import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';
import { PGDatabase } from '@/shared/types/database';

export const mockDatabase = mockDeep<PGDatabase>();
export type MockDatabase = DeepMockProxy<PGDatabase>;

// Reset mocks before each test
beforeEach(() => {
  mockReset(mockDatabase);
});

export const createMockDatabase = (): MockDatabase => mockDatabase;
