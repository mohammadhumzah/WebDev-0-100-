import express from 'express'
import 'dotenv/config'
import cookieParser from 'cookie-parser'
import axios from 'axios'
import jwt from 'jsonwebtoken'
import { SignJWT, jwtVerify } from 'jose';
import crypto from 'node:crypto'
import { start } from 'node:repl'

const app = express()
app.use(express.static("public"));

const startGoogle = (intent) => {
    const state = crypto.randomUUID()
    const cookieOptions = { httpOnly: true, sameSite: "lax", maxAge: 10 * 60 * 1000 }

    res.cookie('oauth_state', state, cookieOptions)
    res.cookie('oauth_intent', intent, cookieOptions)

    const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        response_type: 'code',
        scope: "openid email",
        state
    })

    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
}

app.get('/signup', startGoogle(signup))
app.get('signin', startGoogle(signin))




app.listen(3000, () => {
    console.log('App listening at http://localhost:3000')
})