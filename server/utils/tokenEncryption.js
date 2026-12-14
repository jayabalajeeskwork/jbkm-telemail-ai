
const crypto = require("crypto");

const getEncryptionKey = () => {
  const key = process.env.GMAIL_TOKEN_ENCRYPTION_KEY;

  if (!key || !/^[0-9a-f]{64}$/i.test(key)) {
    throw new Error("Invalid Gmail token encryption key");
  }

  return Buffer.from(key, "hex");
};

const encryptToken = (token) => {
  if (!token) return null;

  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final()
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex")
  ].join(":");
};

const decryptToken = (encryptedToken) => {
  if (!encryptedToken) return null;

  const [ivHex, authTagHex, encryptedHex] =
    encryptedToken.split(":");

  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error("Invalid encrypted token format");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );

  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final()
  ]);

  return decrypted.toString("utf8");
};

module.exports = {
  encryptToken,
  decryptToken
};
