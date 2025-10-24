/**
 * Encryption and Decryption utilities for secret notes
 * Uses Web Crypto API with AES-GCM encryption
 */

// Convert string to Uint8Array
const stringToUint8Array = (str: string): Uint8Array => {
  const encoder = new TextEncoder();
  return encoder.encode(str);
};

// Convert Uint8Array to string
const uint8ArrayToString = (arr: Uint8Array): string => {
  const decoder = new TextDecoder();
  return decoder.decode(arr);
};

// Convert Uint8Array to hex string
const uint8ArrayToHex = (arr: Uint8Array): string => {
  return Array.from(arr)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

// Convert hex string to Uint8Array
const hexToUint8Array = (hex: string): Uint8Array => {
  const matches = hex.match(/.{1,2}/g);
  if (!matches) throw new Error('Invalid hex string');
  return new Uint8Array(matches.map(byte => parseInt(byte, 16)));
};

/**
 * Encrypt content using AES-GCM
 * Returns encrypted data and encryption key
 */
export const encryptContent = async (content: string): Promise<{ 
  encrypted: Uint8Array, 
  key: string,
  iv: string 
}> => {
  try {
    // Generate a random encryption key
    const key = await crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256,
      },
      true,
      ['encrypt', 'decrypt']
    );

    // Generate a random initialization vector
    const iv = crypto.getRandomValues(new Uint8Array(12));

    // Encrypt the content
    const encodedContent = stringToUint8Array(content);
    const encryptedBuffer = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      encodedContent
    );

    // Export the key to raw format
    const exportedKey = await crypto.subtle.exportKey('raw', key);
    const keyArray = new Uint8Array(exportedKey);

    return {
      encrypted: new Uint8Array(encryptedBuffer),
      key: uint8ArrayToHex(keyArray),
      iv: uint8ArrayToHex(iv),
    };
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt content');
  }
};

/**
 * Decrypt content using AES-GCM
 */
export const decryptContent = async (
  encrypted: Uint8Array, 
  keyHex: string,
  ivHex: string
): Promise<string> => {
  try {
    // Convert hex strings back to Uint8Array
    const keyArray = hexToUint8Array(keyHex);
    const iv = hexToUint8Array(ivHex);

    // Import the key
    const key = await crypto.subtle.importKey(
      'raw',
      keyArray,
      {
        name: 'AES-GCM',
        length: 256,
      },
      false,
      ['decrypt']
    );

    // Decrypt the content
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      encrypted
    );

    return uint8ArrayToString(new Uint8Array(decryptedBuffer));
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt content');
  }
};

/**
 * Simple XOR encryption for demonstration (NOT SECURE - use only for testing)
 * Use AES-GCM functions above for production
 */
export const simpleEncrypt = (content: string): { encrypted: Uint8Array, key: string } => {
  const key = crypto.getRandomValues(new Uint8Array(32));
  const keyHex = uint8ArrayToHex(key);
  
  const encoder = new TextEncoder();
  const data = encoder.encode(content);
  
  const encrypted = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i++) {
    encrypted[i] = data[i] ^ key[i % key.length];
  }
  
  return { encrypted, key: keyHex };
};

/**
 * Simple XOR decryption (matches simpleEncrypt)
 */
export const simpleDecrypt = (encrypted: Uint8Array, keyHex: string): string => {
  const key = hexToUint8Array(keyHex);
  
  const decrypted = new Uint8Array(encrypted.length);
  for (let i = 0; i < encrypted.length; i++) {
    decrypted[i] = encrypted[i] ^ key[i % key.length];
  }
  
  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
};
