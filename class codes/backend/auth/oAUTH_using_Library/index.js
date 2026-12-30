import express from 'express'
import jwt from 'jsonwebtoken'
import cookieParser from 'cookie-parser'
import * as client from "openid-client"


const app = express()
app.use(cookieParser())
const users = []

function isAuth(req,res,next){
    const token = req.cookies.sessionToken
    
    const user = users.find((u) => u.sessionToken === token)
    req.user = user
    next()

}

const config = await client.discovery(new URL("https://accounts.google.com"),
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET)


app.get('/signin', async function(req,res){

        // Generate state & pkce this time
        const state = client.randomState();
        const verifier = client.randomPKCECodeVerifier();

        // Save state in user browser as cookie
        const opts = { httpOnly: true, sameSite: "lax", maxAge: 10 * 60 * 1000 };
        res.cookie("oauth_state", state, opts);
        res.cookie("oauth_verifier", verifier, opts);

        // Build query to send to google and redirect user to that link
        const url = client.buildAuthorizationUrl(config, {
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        scope: "openid email",
        state,
        code_challenge: await client.calculatePKCECodeChallenge(verifier),
        code_challenge_method: "S256",
  })

        res.redirect(url.href)
})

app.get('/auth/google/callback', async function(req,res) {

    // sends post req to 'api/google/token' underneath and also checks state and pkce and tells it where to redirect at
    const tokens = await client.authorizationCodeGrant(     
        config,
        new URL(req.originalUrl, process.env.GOOGLE_REDIRECT_URI),
     {
      expectedState: req.cookies.oauth_state,
      pkceCodeVerifier: req.cookies.oauth_verifier,
      idTokenExpected: true,
      }
  )
    console.log(tokens)
    const { sub, email } = tokens.claims();         // or sub = tokens.claims().sub, performs jwtverify and extract step
    let user = users.find(u => u.googleSub === sub);
    
    // Session based not jwt, for my apps user
    const token = crypto.randomUUID()
    user.sessionToken = token
    res.cookie('sessionToken', token)
})

app.get('/logout', isAuth, (req,res)=>{
    res.clearCookie('sessionToken')
    req.user.sessionToken = null        // instant revocation, not possible with jwts
})

app.listen(3000, () => {
    console.log('App listening at http://localhost:3000')
})
