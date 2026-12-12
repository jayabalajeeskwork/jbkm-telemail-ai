
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      mobile: mobile || "",
      password: hashedPassword,
      authProvider: "email"
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile
      }
    });

  } catch (error) {
    console.error("Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is disabled"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

// GOOGLE LOGIN
const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        success: false,
        message: "Google Client ID is not configured on the server."
      });
    }

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required."
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload.email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Verified Google email is required."
      });
    }

    const { sub, name, email, picture } = payload;

    let user = await User.findOne({
      $or: [
        { googleId: sub },
        { email: email.toLowerCase() }
      ]
    });

    if (user && user.googleId !== sub) {
      return res.status(409).json({
        success: false,
        message: "This email already has an account. Sign in using your existing login method first."
      });
    }

    if (!user) {
      user = await User.create({
        name: name || "Google User",
        email: email.toLowerCase(),
        googleId: sub,
        authProvider: "google",
        isEmailVerified: true
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is disabled."
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        picture
      }
    });

  } catch (error) {
    console.error("Google Authentication Error:", error);

    return res.status(401).json({
      success: false,
      message: "Google authentication failed"
    });
  }
};


const linkGoogle = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential is required"
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload.email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified"
      });
    }

    const googleEmail = payload.email.toLowerCase();

    if (googleEmail !== req.user.email.toLowerCase()) {
      return res.status(403).json({
        success: false,
        message: "Use the Google account with the same email address"
      });
    }

    const existingGoogleUser = await User.findOne({
      googleId: payload.sub
    });

    if (
      existingGoogleUser &&
      existingGoogleUser._id.toString() !== req.user._id.toString()
    ) {
      return res.status(409).json({
        success: false,
        message: "This Google account is already linked to another account"
      });
    }

    req.user.googleId = payload.sub;
    req.user.authProvider = "both";
    req.user.isEmailVerified = true;

    await req.user.save();

    return res.status(200).json({
      success: true,
      message: "Google account linked successfully"
    });
  } catch (error) {
    console.error("Google Linking Error:", error);

    return res.status(401).json({
      success: false,
      message: "Unable to link Google account"
    });
  }
};


module.exports = {
  register,
  login,
  googleLogin,
  linkGoogle
};