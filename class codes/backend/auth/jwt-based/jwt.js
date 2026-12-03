//Write a function that takes in a username and password and returns a JWT token with the username encoded. Should return null if the username is not a valid email or if the password is less than 6 characters.

import jwt from 'jsonwebtoken'
const JWT_SECRET = 'sshhh'

function encoded(req,res){
    const username = req.body.username
    const password = req.body.password.trim()

    if(!username || password.length < 6){
        return null
    }
    const token = jwt.sign({username},JWT_SECRET)
    console.log(token)

    res.status(201).json({token:token})
}

//  Write a function that takes a jwt as input and returns true if the jwt can be DECODED (not verified). Return false otherwise

function jwtdecode(req,res){
    const token = req.headers.authorization
    const payload = jwt.decode(token)
    if(payload){
        req.user = payload
        return true
    }
    else{
        return false
    }
}

//  Write a function that takes a jwt as input and returns true if the jwt can be VERIFIED. Return false otherewise

function jwtverify(req,res){
    const token = req.cookies.token
    try {
        const verifiedToken = jwt.verify(token, JWT_SECRET)
        req.humzah = verifiedToken
        next()
    } catch (error) {
        return res.json(401).json({error:'Not authorized'})
    }
}