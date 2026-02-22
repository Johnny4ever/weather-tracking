/**
 * @jest-environment jsdom
 */

import { writeCache, readCache, readCacheWithTimestamp, clearCache } from '../src/renderer/services/cache';

describe('cache', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('writeCache and readCache', () => {
    it('writes and reads data', () => {
      writeCache('test-key', { foo: 'bar' });
      const result = readCache<{ foo: string }>('test-key');
      expect(result).toEqual({ foo: 'bar' });
    });

    it('returns null for missing key', () => {
      const result = readCache('nonexistent');
      expect(result).toBeNull();
    });

    it('returns null for expired data', () => {
      // Write data with a timestamp in the past
      const cached = {
        data: { foo: 'bar' },
        timestamp: Date.now() - 4 * 60 * 60 * 1000, // 4 hours ago
      };
      localStorage.setItem('test-key', JSON.stringify(cached));

      // Default TTL is 3 hours, so this should be expired
      const result = readCache('test-key');
      expect(result).toBeNull();
    });

    it('returns data within custom TTL', () => {
      const cached = {
        data: { foo: 'bar' },
        timestamp: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
      };
      localStorage.setItem('test-key', JSON.stringify(cached));

      const result = readCache('test-key', 24 * 60 * 60 * 1000); // 24h TTL
      expect(result).toEqual({ foo: 'bar' });
    });

    it('returns null for corrupted data', () => {
      localStorage.setItem('test-key', 'not-json');
      const result = readCache('test-key');
      expect(result).toBeNull();
    });
  });

  describe('readCacheWithTimestamp', () => {
    it('returns data with timestamp', () => {
      writeCache('test-key', { foo: 'bar' });
      const result = readCacheWithTimestamp<{ foo: string }>('test-key');
      expect(result).not.toBeNull();
      expect(result!.data).toEqual({ foo: 'bar' });
      expect(typeof result!.timestamp).toBe('number');
    });
  });

  describe('clearCache', () => {
    it('removes cached data', () => {
      writeCache('test-key', { foo: 'bar' });
      clearCache('test-key');
      const result = readCache('test-key');
      expect(result).toBeNull();
    });
  });
});
