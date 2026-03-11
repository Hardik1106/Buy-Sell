import crypto from 'crypto';

const algorithm = "aes-256-cbc"; // Define the encryption algorithm

// Ensure the secret key is exactly 32 bytes using SHA-256 hashing
const get32ByteKey = (key) => {
    return crypto.createHash('sha256').update(key).digest(); // Always returns a 32-byte key
};


const secretKey = process.env.OTP_SECRET_KEY || "your_32_character_secret_key"; // 32-byte key

import { randomBytes } from 'crypto';

// Encrypt OTP
const encryptOtp = (otp) => {
    try {
        if (!otp || typeof otp !== "string") {
            console.error("OTP is undefined or null.");
            return null;
        }
      const iv = randomBytes(16); // Generate a random IV
      console.log('IV:', iv.toString('hex'));
      const cipher = crypto.createCipheriv(algorithm, get32ByteKey(secretKey), iv);
      let encrypted = cipher.update(otp, "utf-8", "hex");
      encrypted += cipher.final("hex");
      return iv.toString("hex") + ":" + encrypted; // Store IV with encrypted OTP
    } catch (error) {
      console.error("Error encrypting OTP:", error.message);
      return null;
    }
};
  
  // Decrypt OTP
const decryptOtp = (hashedOtp) => {
    try {
      const parts = hashedOtp.split(":");
      if (parts.length !== 2) return null;
  
      const iv = Buffer.from(parts[0], "hex");
      const encryptedText = Buffer.from(parts[1], "hex");
      const decipher = crypto.createDecipheriv(algorithm, get32ByteKey(secretKey), iv);
      
      let decrypted = decipher.update(encryptedText, "hex", "utf-8");
      decrypted += decipher.final("utf-8");
      return decrypted;
    } catch (error) {
      console.error("Error decrypting OTP:", error.message);
      return null;
    }
};

export { encryptOtp, decryptOtp };