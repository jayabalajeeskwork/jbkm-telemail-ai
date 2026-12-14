
const { google } = require("googleapis");

const GmailToken = require("../models/GmailToken");
const { decryptToken } = require("../utils/tokenEncryption");

// Create Gmail client for the logged-in user
const getGmailClient = async (userId) => {
  const savedToken = await GmailToken.findOne({ userId });

  if (!savedToken || !savedToken.encryptedRefreshToken) {
    throw new Error("Gmail account is not connected");
  }

  const refreshToken = decryptToken(
    savedToken.encryptedRefreshToken
  );

  const accessToken = decryptToken(
    savedToken.encryptedAccessToken
  );

  const userOAuthClient = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL
  );

  userOAuthClient.setCredentials({
    refresh_token: refreshToken,
    access_token: accessToken || undefined,
    expiry_date: savedToken.expiryDate
      ? new Date(savedToken.expiryDate).getTime()
      : undefined
  });

  return google.gmail({
    version: "v1",
    auth: userOAuthClient
  });
};

// Decode Gmail message content
const decodeEmailBody = (data) => {
  if (!data) return "";

  return Buffer.from(data, "base64url").toString("utf8");
};

// Remove HTML tags when plain text is unavailable
const cleanHtml = (html) => {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
};

// Extract text from Gmail MIME payload
const extractEmailBody = (payload) => {
  if (!payload) return "";

  let plainText = "";
  let htmlText = "";

  const processPart = (part) => {
    if (!part) return;

    const mimeType = part.mimeType || "";
    const bodyData = part.body?.data;

    // Ignore attachments
    if (part.filename) return;

    if (mimeType === "text/plain" && bodyData) {
      plainText += decodeEmailBody(bodyData) + "\n";
    }

    if (mimeType === "text/html" && bodyData) {
      htmlText += decodeEmailBody(bodyData) + "\n";
    }

    if (part.parts) {
      part.parts.forEach(processPart);
    }
  };

  processPart(payload);

  return plainText.trim() || cleanHtml(htmlText);
};

// Get recent Gmail messages
const getEmails = async (userId) => {
  const gmail = await getGmailClient(userId);

  const response = await gmail.users.messages.list({
    userId: "me",
    maxResults: 20,
    q: "newer_than:30d"
  });

  const messageIds = response.data.messages || [];

  const emails = await Promise.all(
    messageIds.map(async (message) => {
      const result = await gmail.users.messages.get({
        userId: "me",
        id: message.id,
        format: "full"
      });

      const headers = result.data.payload?.headers || [];

      const getHeader = (name) =>
        headers.find(
          (header) =>
            header.name.toLowerCase() === name.toLowerCase()
        )?.value || "";

      const body = extractEmailBody(result.data.payload);

      return {
        id: result.data.id,
        threadId: result.data.threadId,
        subject: getHeader("Subject"),
        from: getHeader("From"),
        date: getHeader("Date"),
        snippet: result.data.snippet || "",
        body
      };
    })
  );

  return emails;
};

module.exports = {
  getEmails
};
