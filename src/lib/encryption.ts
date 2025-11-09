// src/lib/encryption.ts
import crypto from "crypto";

const ALGORITHM = "aes-256-cbc";
const IV_LENGTH = 16; // 16 bytes for AES

// Must be 32 bytes (256 bits) for AES-256
const SECRET_KEY =
  process.env.ENCRYPTION_KEY ||
  "your_default_32byte_key_1234567890123456";

/**
 * Ensure the SECRET_KEY is 32 bytes long.
 */
if (Buffer.from(SECRET_KEY).length !== 32) {
  console.warn(
    "⚠️ ENCRYPTION_KEY must be exactly 32 bytes long. Current length:",
    Buffer.from(SECRET_KEY).length
  );
}

/**
 * Encrypt a text string (e.g. API secret key)
 * @param text - The plain string to encrypt
 * @returns The IV and encrypted text joined by ":"
 */
export function encrypt(text: string): string {
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(SECRET_KEY), iv);

    let encrypted = cipher.update(text, "utf8");
    encrypted = Buffer.concat([encrypted, cipher.final()]);

    // return as iv:encrypted (hex)
    return `${iv.toString("hex")}:${encrypted.toString("hex")}`;
  } catch (err) {
    console.error("❌ Encryption error:", err);
    throw new Error("Failed to encrypt data");
  }
}

/**
 * Decrypt a previously encrypted string.
 * @param text - The string in "iv:encryptedHex" format
 * @returns The decrypted plaintext string
 */
export function decrypt(text: string): string {
  try {
    const [ivHex, encryptedHex] = text.split(":");
    if (!ivHex || !encryptedHex) throw new Error("Invalid encrypted format");

    const iv = Buffer.from(ivHex, "hex");
    const encryptedText = Buffer.from(encryptedHex, "hex");

    const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(SECRET_KEY), iv);

    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString("utf8");
  } catch (err) {
    console.error("❌ Decryption error:", err);
    throw new Error("Failed to decrypt data");
  }
}
