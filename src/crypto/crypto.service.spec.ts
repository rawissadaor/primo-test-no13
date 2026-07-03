import { Test, TestingModule } from '@nestjs/testing';
import { CryptoService } from './crypto.service';
import * as fs from 'fs';
import * as path from 'path';

describe('CryptoService', () => {
  let service: CryptoService;

  beforeAll(() => {
    // Ensure keys exist before tests
    const keysDir = path.join(process.cwd(), 'keys');
    if (!fs.existsSync(keysDir)) {
      throw new Error('Keys directory not found. Run key generation.');
    }
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CryptoService],
    }).compile();

    service = module.get<CryptoService>(CryptoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('encryptData', () => {
    it('should return data1 and data2 as base64 strings', () => {
      const result = service.encryptData('test payload');
      expect(result).toHaveProperty('data1');
      expect(result).toHaveProperty('data2');
      expect(typeof result.data1).toBe('string');
      expect(typeof result.data2).toBe('string');
      expect(result.data1.length).toBeGreaterThan(0);
      expect(result.data2.length).toBeGreaterThan(0);
    });

    it('should produce different data1/data2 for same payload on repeated calls (due to random key + iv)', () => {
      const payload = 'same payload for test';
      const first = service.encryptData(payload);
      const second = service.encryptData(payload);

      expect(first.data1).not.toEqual(second.data1);
      expect(first.data2).not.toEqual(second.data2);
    });

    it('should encrypt up to 2000 character payload without error', () => {
      const longPayload = 'x'.repeat(2000);
      expect(() => service.encryptData(longPayload)).not.toThrow();
    });
  });

  describe('decryptData', () => {
    it('should correctly decrypt data that was just encrypted', () => {
      const originalPayload = 'This is a secret message for round-trip test!';
      const encrypted = service.encryptData(originalPayload);
      const decrypted = service.decryptData(encrypted.data1, encrypted.data2);

      expect(decrypted.payload).toEqual(originalPayload);
    });

    it('should handle empty payload correctly', () => {
      const encrypted = service.encryptData('');
      const decrypted = service.decryptData(encrypted.data1, encrypted.data2);
      expect(decrypted.payload).toEqual('');
    });

    it('should handle special characters and unicode', () => {
      const payload = 'Hello 世界! @#$%^&*() \n\t"quotes"';
      const encrypted = service.encryptData(payload);
      const decrypted = service.decryptData(encrypted.data1, encrypted.data2);
      expect(decrypted.payload).toEqual(payload);
    });

    it('should throw or fail on invalid data1', () => {
      expect(() => {
        service.decryptData('invalid-base64!!!', 'abc:def');
      }).toThrow();
    });
  });

  describe('round-trip encryption/decryption', () => {
    it('should preserve exact payload after encrypt -> decrypt', () => {
      const payloads = [
        'short',
        'a bit longer payload with spaces and numbers 12345',
        JSON.stringify({ user: 'test', items: [1, 2, 3] }),
        'A'.repeat(1500),
      ];

      payloads.forEach((payload) => {
        const enc = service.encryptData(payload);
        const dec = service.decryptData(enc.data1, enc.data2);
        expect(dec.payload).toEqual(payload);
      });
    });
  });
});
