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
    
    if(token){
       try {
        const payload = jwt.verify(token, process.env.JWT_SECRET)
        console.log('req.user has', payload)
        req.user = payload
        next()

    } catch (error) {
        return res.status(404).json({error: error.message})
    }
    }

    else{
        return res.status(401).json({error: 'Unauthorized'})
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

        const token = jwt.sign({id:user._id}, process.env.JWT_SECRET)
        console.log('generated token is',token)
        const cookieOptions = {
             secure: true,
             httpOnly: true,
             maxAge: 15 * 60 * 1000
        }
        res.cookie('token', token, cookieOptions)
        res.status(200).json({message:'signed in successfully',
            token:token
        })
    } 
    catch (error) {
        console.log(error.message)
        res.status(500).json({error:'Could not signin'})
    }
})

// user data return route
app.get('/me',auth, async(req,res) => {
        const user = await User.findById(req.user.id)
        if(!user){
            return res.status(401).json({ error: 'unauthorized' })
        }
        res.status(200).json({
            username: user.username,
            password: user.password
        })
})

// logout

app.get('/logout', async(req,res) => {
    res.clearCookie(token)
    res.status(200).json({message:'logged out successfully'})
})



await db()
console.log('------Now starting server------')
app.listen(port, ()=>{
    console.log(`App listening at http://localhost:${port}`)
})

