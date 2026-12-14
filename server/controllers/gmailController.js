
const jwt = require("jsonwebtoken");
const GmailToken = require("../models/GmailToken");
const oauth2Client = require("../config/googleOAuth");
const { encryptToken } = require("../utils/tokenEncryption");
const { getEmails } = require("../services/gmailService");

const GMAIL_SCOPE =
  "https://www.googleapis.com/auth/gmail.readonly";

// Connect Gmail
const connectGmail = (req, res) => {
  const state = jwt.sign(
    {
      userId: req.user._id.toString(),
      purpose: "gmail-oauth"
    },
    process.env.JWT_SECRET,
    { expiresIn: "10m" }
  );

  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [GMAIL_SCOPE],
    state
  });

  return res.json({ authUrl });
};

// Google OAuth callback
const gmailCallback = async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return res.status(400).send("Missing OAuth code or state");
    }

    const decoded = jwt.verify(state, process.env.JWT_SECRET);

    if (decoded.purpose !== "gmail-oauth") {
      return res.status(400).send("Invalid OAuth state");
    }

    const { tokens } = await oauth2Client.getToken(code);

    const existingToken = await GmailToken.findOne({
      userId: decoded.userId
    });

    if (!tokens.refresh_token && !existingToken?.encryptedRefreshToken) {
      return res.status(400).send(
        "Google did not provide a refresh token. Please reconnect and grant consent."
      );
    }

    const tokenData = {
      userId: decoded.userId,
      encryptedAccessToken: tokens.access_token
        ? encryptToken(tokens.access_token)
        : existingToken?.encryptedAccessToken,
      encryptedRefreshToken: tokens.refresh_token
        ? encryptToken(tokens.refresh_token)
        : existingToken?.encryptedRefreshToken,
      expiryDate: tokens.expiry_date
        ? new Date(tokens.expiry_date)
        : existingToken?.expiryDate,
      scope: tokens.scope || existingToken?.scope || GMAIL_SCOPE,
      tokenType: tokens.token_type || "Bearer"
    };

    await GmailToken.findOneAndUpdate(
      { userId: decoded.userId },
      tokenData,
      { upsert: true, new: true, runValidators: true }
    );

    const frontendUrl =
      process.env.FRONTEND_URL || "http://localhost:5173";

    return res.redirect(
      `${frontendUrl}/emails?gmail=connected`
    );

  } catch (error) {
    console.error("Gmail OAuth error:", error.message);

    const frontendUrl =
      process.env.FRONTEND_URL || "http://localhost:5173";

    return res.redirect(
      `${frontendUrl}/emails?gmail=error`
    );
  }
};

// Check Gmail connection
const getGmailStatus = async (req, res) => {
  try {
    const connection = await GmailToken.findOne({
      userId: req.user._id
    });

    return res.json({
      connected: Boolean(connection?.encryptedRefreshToken)
    });

  } catch (error) {
    return res.status(500).json({
      message: "Unable to check Gmail connection"
    });
  }
};

// Disconnect Gmail
const disconnectGmail = async (req, res) => {
  try {
    await GmailToken.deleteOne({
      userId: req.user._id
    });

    return res.json({
      message: "Gmail disconnected successfully"
    });

  } catch (error) {
    return res.status(500).json({
      message: "Unable to disconnect Gmail"
    });
  }
};

const getGmailMessages = async (req, res) => {
  try {
    const emails = await getEmails(req.user._id);

    return res.json({
      success: true,
      total: emails.length,
      emails
    });

  } catch (error) {
    console.error("Gmail fetch error:", error.message);

    if (error.message === "Gmail account is not connected") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Unable to retrieve Gmail messages"
    });
  }
};

module.exports = {
  connectGmail,
  gmailCallback,
  getGmailStatus,
  disconnectGmail,
  getGmailMessages
};