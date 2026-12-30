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

const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"))
const users = []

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
        scope: "openid email",
        state
    })

    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
    }

}

app.get('/signup', startGoogle('signup'))
app.get('/signin', startGoogle('signin'))

app.get('/auth/google/callback', async function(req,res){

    const state = req.query.state
    const code = req.query.code

    if( state !== req.cookies.oauth_state){
        return res.status(403).json('Invalid state')
    }
    res.clearCookie('oauth_state')

    try {
        // Exchange code for token
        const response = await axios.post("https://oauth2.googleapis.com/token", 
                                    new URLSearchParams({
                                        grant_type: 'authorization_code',
                                        code: code,
                                        client_id: process.env.GOOGLE_CLIENT_ID,
                                        client_secret: process.env.GOOGLE_CLIENT_SECRET,
                                        redirect_uri: process.env.GOOGLE_REDIRECT_URI
                                    }))
        const accessToken = response.data.access_token
        console.log('Access token =', accessToken)                       
        const token = response.data.id_token 
        console.log('id_token extracted from response.data is', token)  

        // JWT Verify the token that was sent by google to decode information
        // JOSE return an object which that contains payload so have to destructure it. { {payload: {sub:8484, email:hdhd }} }
        const {payload} = await jwtVerify(token, JWKS, {
            issuer: "https://accounts.google.com",          // Google made it
            audience: process.env.GOOGLE_CLIENT_ID,         // made for YOUR app
        } )
        console.log(payload)

        // Create user in your own database

        users.push({email: payload.email, id: payload.sub})
        console.log(users)
                             
    } 
    catch (error) {
        console.log(error.response.message)
        res.status(500).json({error: error.response.message}) 
    }
    
})




app.listen(3000, () => {
    console.log('App listening at http://localhost:3000')
})