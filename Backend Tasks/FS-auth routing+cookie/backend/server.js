import express from 'express'
import jwt from  'jsonwebtoken'
import path from 'path'
import cookieParser from 'cookie-parser'

const app = express()
app.use(express.json())
app.use(cookieParser())
app.use(express.static(path.join(import.meta.dirname, '../frontend')))



const users = []
const JWT_SECRET = 'ssshhh'

//Middleware Auth
function auth(req,res,next){
    const tok = req.cookies.token

    if(tok){
      try {
        const payload = jwt.verify(tok, JWT_SECRET)
        req.user = payload
        console.log(req.user)
        next()
    } 
    catch (error) {
        return res.status(401).json({error: error.message})
    }
    }else{
        return res.status(401).json({error: 'Unauthorized'})
    }
    
}

// Controllers
app.post('/signup', function(req,res){
    const username = req.body.username 
    const password = req.body.password 

    if(!username || !password){
        return res.status(404).json({error: 'Invalid username or password'})
    }

    users.push({
        username:username,
        password: password
    })
    console.log('users after signing up=' , users)

    res.status(200).json({
        message: 'Signed Up Successfully'
    })
})

app.post('/signin', function(req,res){
    const username = req.body.username
    const password = req.body.password

    if(!username || !password){
        return res.status(401).json({error: 'Invalid username or password'})
    }

    const user = users.find(u => u.username === username && u.password === password)
    if(user){
        const tok = jwt.sign({username: user.username}, JWT_SECRET, {expiresIn: '15 min'})
        const cookieOptions = {
            secure: true,
            httpOnly: true,
            maxAge: 15 * 60 * 1000
        }
        res.cookie("token", tok, cookieOptions)
        res.json({message:'Signed In Successfully',
        })
    }
    else{
        return res.status(404).json({error:'User doesnt exist'})
    }
})

app.get('/me', auth, function (req,res){
    const user = users.find(u => u.username === req.user.username)
    console.log("user in /me =" , user)
    if(!user){
        return res.status(404).json({error: 'user not found'})
    }
    res.json({
        username: user.username,
        password: user.password
    })
})

app.post('/logout', function(req,res){
    res.clearCookie('token')
    res.status(200).json({message:"Logged out successfully"})
})



app.listen(3000,()=>{
    console.log('app listenin at http://localhost:3000')
})

