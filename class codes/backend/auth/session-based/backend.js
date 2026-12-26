import express from express
import crypto from 'node:crypto'
import session from 'express-session'

const app = express()

import {users,authMiddle} from './auth.js'

app.post('/signup', async function(req,res){
    const {username,password} = req.body

    users.push({
        username: username,
        password: password,
        _id: crypto.randomUUID()
    })
    res.status(201).json({message:'Signed up'})
    
})

app.post('/login', async function(req,res){
    const {username,password} = req.body
    const user = users.find({username:username, password:password})
    if(!user){
        return res.status(401).json("error user not found")
    }

    const sessionToken = crypto.randomUUID() // Can use express-session as express-session creates the session & sets the cookie
    user.sessionToken = sessionToken        // header as req.session.userId = user._id
    res.cookie('Session_Token', sessionToken) //  res.json({ message: "Logged in" });
    res.status(200).json('logged in')
})


app.get('/me', authMiddle, async function(req,res){
    const user = req.user})