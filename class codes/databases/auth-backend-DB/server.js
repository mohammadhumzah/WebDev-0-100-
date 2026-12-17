import express from 'express'
import jwt from 'jsonwebtoken'
import cookieParser from 'cookie-parser'
import 'dotenv/config'
import db from './db.js'
import User from './model_user.js'

const port = process.env.PORT
const app = express()
app.use(express.json())
app.use(cookieParser())

//Middleware to check whether correct credentials

function auth(req,res,next){
    const token = req.cookies.token
    
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET)

    } catch (error) {
        
    }
    
}

//signup route
app.post('/signup', async(req,res) => {
    const {username,password} = req.body
    
    try {
         const user = await User.create({
         username: username,
         password: password
    })
    console.log(user)
    res.status(201).json(user)
    } 
    
    catch (error) {
        console.log(error.message)
        res.status(500).json({error:'User not created'})
    }
   
})

//signin route
app.post('/signin', async(req,res) => {
    const {username,password} = req.body

    try {
        const user = await User.findOne({username: username, password:password})
        if (!user) {
                    return res.status(401).json({ error: 'Invalid username or password' })
                   }

        const token = jwt.sign({username:user.username}, process.env.JWT_SECRET)
        console.log(token)
        const cookieOptions = {
             secure: true,
             httpOnly: true,
             maxAge: 15 * 60 * 1000
        }
        res.cookie('token', token, cookieOptions)
        res.status(200).json({message:'signed in successfully',
        })
    } 
    catch (error) {
        console.log(error.message)
        res.status(500).json({error:'Could not signin'})
    }
})

app.get('/me', async(req,res) => {

})



await db()
console.log('------Now starting server------')
app.listen(port, ()=>{
    console.log(`App listening at http://localhost:${port}`)
})

