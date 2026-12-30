import express from 'express'
import 'dotenv/config'
import cookieParser from 'cookie-parser'
import axios from 'axios'
import jwt from 'jsonwebtoken'
import { createRemoteJWKSet, SignJWT, jwtVerify } from 'jose';
import crypto from 'node:crypto'


const app = express()
app.use(express.static("public"))
app.use(cookieParser())

// Tells jose where to download from the googles public key required for verifying jwt
const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"))
const users = []

// Middleware auth function for my own app
function auth(req,res,next){
        const token = req.cookies.loginToken
        if(!token){
            return res.status(401).json({error: 'You are not authorized'})
        }

        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET)
            req.user = payload
            // {
//          googleSub: '108234567890123456789',
//             iat: 1767092340
//            }

            console.log(req.user)
            next()
        } catch (error) {
            return res.status(401).json({error:'Unauthorized'})
        }
}

// Common function call for signin and signup
function startGoogle(intent){

    return function (req,res) {
         const state = crypto.randomUUID()
         const cookieOptions = { httpOnly: true, sameSite: "lax", maxAge: 10 * 60 * 1000 }

        res.cookie('oauth_state', state, cookieOptions)
        res.cookie('oauth_intent', intent, cookieOptions)

        const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        response_type: 'code',
        scope: "openid email https://www.googleapis.com/auth/calendar.readonly",
        state
    })

    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
    }

}

app.get('/signup', startGoogle('signup'))
app.get('/signin', startGoogle('signin'))

// Callback
app.get('/auth/google/callback', async function(req, res) {
    // Look for state and code in the URL
    const { state, code } = req.query;

    if (!state || state !== req.cookies.oauth_state) {
        return res.status(403).json({ error: 'Invalid or missing OAuth state' });
    }

    if (!code) {
        return res.status(400).json({ error: 'Missing authorization code' });
    }

    try {
        const response = await axios.post(
            'https://oauth2.googleapis.com/token',
            new URLSearchParams({
                grant_type: 'authorization_code',
                code,
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                redirect_uri: process.env.GOOGLE_REDIRECT_URI,
            })
        );

        const accessToken = response.data.access_token;
        console.log('Access token =', accessToken);
        const token = response.data.id_token;
        console.log('id_token extracted from response.data is', token);

        //Jose returns an object which contains another object called payload so needs to be unwrapped 
        const { payload } = await jwtVerify(token, JWKS, {
            issuer: 'https://accounts.google.com',
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        console.log(payload);

        const intent = req.cookies.oauth_intent;

        if (intent === 'signup') {
            const exists = users.find(u => u.googleSub === payload.sub);
            if (exists) {
                return res.status(409).json({ error: 'Account already exists. Please sign in.' });
            }

            users.push({ id: crypto.randomUUID(), email: payload.email, googleSub: payload.sub });
            console.log(users);
            return res.status(201).json({ message: 'Account created' });
        }

        if (intent === 'signin') {
            const user = users.find(u => u.googleSub === payload.sub);
            if (!user) {
                return res.status(404).json({ error: 'Account not found. Please sign up first.' });
            }

            const loginToken = jwt.sign({ googleSub: user.googleSub }, process.env.JWT_SECRET);
            res.cookie('loginToken', loginToken);
            return res.status(200).json({ message: 'Logged in successfully' });
        }


        return res.status(400).json({ error: 'Invalid or missing OAuth intent' });

    } catch (error) {
        console.error('OAuth callback error:', error.response?.data || error.message);

        return res.status(500).json({ error: 'Authentication failed' });
    }
});

// Own app route
app.get('/me',auth, async function(req,res){
    const user = users.find(u => req.user.googleSub === u.googleSub)
    if(!user){
        return res.status(404).json({error:'Could not find that'})
    }

    res.status(200).json(user)
})

//  Triggered by "Sync Calendar" button (NO Bearer token here)
app.get("/auth/google/calendar", (req, res) => {
    
            const state = crypto.randomUUID()
            res.cookie('calendar_cookie', state)
            const params = new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID,
                redirect_uri: "http://localhost:3000/auth/google/calendar/callback",
                response_type: "code",
                scope: "https://www.googleapis.com/auth/calendar.readonly",
                state,
                include_granted_scopes: "true", // keeps earlier login scopes
            });
            res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

// Callback when google returns calander data
app.get('/auth/google/calendar/callback', async function (req,res){
           const {code,state} = req.query

           if(state !== req.query.state ){
            return res.status(403).json({error: 'Bad state'})
           }

           try {
            const response = await axios.post("https://oauth2.googleapis.com/token", {
                code,
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                redirect_uri: "http://localhost:3000/auth/google/calendar/callback",
                grant_type: "authorization_code",
            })

            const accessToken = response.data.access_token
            // Use this access token to ask for reading calander

            const calander = await axios.get("https://www.googleapis.com/calendar/v3/calendars/primary/events",
                {
                    headers: { Authorization: `Bearer ${accessToken}`},
                    params: {maxResults: 5}
                }
            )

            res.status(200).json(calander.data.items)
           } 
           
           catch (error) {
            console.error(error.message || error.response.data)
            res.status(500).json({error:'bye bye israeel'})
           }
})

app.listen(3000, () => {
    console.log('App listening at http://localhost:3000')
})