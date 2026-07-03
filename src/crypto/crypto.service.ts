import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class CryptoService {
  private readonly privateKey: string;
  private readonly publicKey: string;

  constructor() {
    const keysDir = path.join(process.cwd(), 'keys');
    this.privateKey = fs.readFileSync(path.join(keysDir, 'private.pem'), 'utf8');
    this.publicKey = fs.readFileSync(path.join(keysDir, 'public.pem'), 'utf8');
  }

  /**
   * Generates a random 32-byte AES key and returns it as Buffer.
   */
  private generateAesKey(): Buffer {
    return crypto.randomBytes(32); // AES-256
  }

  /**
   * Encrypts payload using AES-256-CBC.
   * Returns base64 string formatted as: iv:encryptedData
   */
  private encryptWithAes(payload: string, aesKey: Buffer): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', aesKey, iv);
    const encrypted = Buffer.concat([
      cipher.update(payload, 'utf8'),
      cipher.final(),
    ]);
    // Format: base64(iv):base64(ciphertext)
    return `${iv.toString('base64')}:${encrypted.toString('base64')}`;
  }

  /**
   * Decrypts data using AES-256-CBC.
   * Expects format: ivBase64:cipherBase64
   */
  private decryptWithAes(encryptedData: string, aesKey: Buffer): string {
    const parts = encryptedData.split(':');
    if (parts.length !== 2) {
      throw new Error('Invalid data2 format');
    }
    const iv = Buffer.from(parts[0], 'base64');
    const ciphertext = Buffer.from(parts[1], 'base64');

    if (iv.length !== 16) {
      throw new Error('Invalid IV length');
    }

    const decipher = crypto.createDecipheriv('aes-256-cbc', aesKey, iv);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  }

  /**
   * Encrypts the AES key using RSA private key (reverse encryption)
   */
  private encryptKeyWithPrivateKey(aesKey: Buffer): string {
    const encrypted = crypto.privateEncrypt(
      {
        key: this.privateKey,
        padding: crypto.constants.RSA_PKCS1_PADDING,
      },
      aesKey,
    );
    return encrypted.toString('base64');
  }

  /**
   * Decrypts data1 (encrypted AES key) using RSA public key
   */
  private decryptKeyWithPublicKey(encryptedKeyBase64: string): Buffer {
    const encryptedKey = Buffer.from(encryptedKeyBase64, 'base64');
    const decrypted = crypto.publicDecrypt(
      {
        key: this.publicKey,
        padding: crypto.constants.RSA_PKCS1_PADDING,
      },
      encryptedKey,
    );
    return decrypted;
  }

  /**
   * Encrypt flow:
   * 1. Generate random AES-256 key
   * 2. Encrypt payload -> data2 using AES
   * 3. Encrypt AES key -> data1 using RSA private key
   */
  encryptData(payload: string): { data1: string; data2: string } {
    const aesKey = this.generateAesKey();
    const data2 = this.encryptWithAes(payload, aesKey);
    const data1 = this.encryptKeyWithPrivateKey(aesKey);
    return { data1, data2 };
  }

  /**
   * Decrypt flow:
   * 1. Decrypt data1 using public key to recover AES key
   * 2. Decrypt data2 using recovered AES key
   */
  decryptData(data1: string, data2: string): { payload: string } {
    const aesKey = this.decryptKeyWithPublicKey(data1);
    const payload = this.decryptWithAes(data2, aesKey);
    return { payload };
  }
}
