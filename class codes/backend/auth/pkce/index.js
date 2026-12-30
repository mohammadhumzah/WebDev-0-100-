import crypto from "crypto";
import axios from "axios";
import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const REDIRECT = process.env.GOOGLE_REDIRECT_URI;
const cookieOpts = { httpOnly: true, sameSite: "lax", maxAge: 10 * 60 * 1000 };

app.get("/auth/google", (req, res) => {
  const state = crypto.randomUUID();
  const verifier = crypto.randomBytes(32).toString("base64url");            // secret, stays with you
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url"); // hash, sent now

  res.cookie("oauth_state", state, cookieOpts);
  res.cookie("oauth_verifier", verifier, cookieOpts);

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: REDIRECT,
    response_type: "code",
    scope: "openid email https://www.googleapis.com/auth/calendar.readonly",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

app.get("/auth/google/callback", async (req, res) => {
  const { code, state } = req.query;
  const { oauth_state, oauth_verifier } = req.cookies;
  res.clearCookie("oauth_state");
  res.clearCookie("oauth_verifier");

  if (!code || !oauth_state || state !== oauth_state) return res.status(403).send("bad request");

  try {
    const { data } = await axios.post("https://oauth2.googleapis.com/token", new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      code_verifier: oauth_verifier,     // Google hashes this and compares with the challenge
    }));

    // OIDC: who is this?
    const { payload } = await jwtVerify(data.id_token, JWKS, {
      issuer: "https://accounts.google.com",
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    // OAuth: what can I fetch for them?
    const events = await axios.get("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
      headers: { Authorization: `Bearer ${data.access_token}` },
      params: { maxResults: 5 },
    });

    res.json({ sub: payload.sub, email: payload.email, events: events.data.items });
  } catch (err) {
    console.error(err.response?.data ?? err.message);
    res.status(500).send("login failed");
  }
});