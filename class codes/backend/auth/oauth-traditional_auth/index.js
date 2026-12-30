import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import axios from "axios";
import { User } from "./models/User.js";

const app = express();
app.use(express.json());

function setSessionCookie(res, userId) {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie("session_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// 1. Local Signup
app.post("/signup", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || password.length < 8) {
    return res.status(400).json({ error: "Valid email and password (8+ chars) required" });
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      const msg = existing.authProviders.includes("local")
        ? "Account already exists"
        : "Email already linked to Google. Use Sign in with Google.";
      return res.status(409).json({ error: msg });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Omit googleSub so MongoDB's sparse unique index ignores this document
    const user = await User.create({
      email: normalizedEmail,
      passwordHash,
      authProviders: ["local"],
    });

    setSessionCookie(res, user._id);
    res.status(201).json({ id: user._id, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Signup failed" });
  }
});

// 2. Local Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (!user.passwordHash) {
      return res.status(401).json({ error: "Use Sign in with Google for this account" });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    setSessionCookie(res, user._id);
    res.json({ id: user._id, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

// 3. Google OIDC Callback (handles both Google signup, login, and linking)
app.get("/auth/google/callback", async (req, res) => {
  const { code } = req.query;
  if (!code) return res.status(400).json({ error: "Missing authorization code" });

  try {
    const tokenRes = await axios.post("https://oauth2.googleapis.com/token", {
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: "http://localhost:3000/auth/google/callback",
      grant_type: "authorization_code",
    });

    // In production, verify id_token signature via jose's createRemoteJWKSet
    const payload = jwt.decode(tokenRes.data.id_token);
    const { sub: googleSub, email } = payload;
    const normalizedEmail = email.toLowerCase();

    // Find by googleSub first, otherwise by email (to link existing local accounts)
    let user = await User.findOne({ $or: [{ googleSub }, { email: normalizedEmail }] });

    if (!user) {
      user = await User.create({
        email: normalizedEmail,
        googleSub,
        authProviders: ["google"],
      });
    } else if (!user.googleSub) {
      user.googleSub = googleSub;
      if (!user.authProviders.includes("google")) {
        user.authProviders.push("google");
      }
      await user.save();
    }

    setSessionCookie(res, user._id);
    res.redirect("/dashboard");
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Google login failed" });
  }
});
