import express from 'express'
import jwt from  'jsonwebtoken'
import path from 'path'
import bcrypt from 'bcrypt'

const app = express()
app.use(express.json())
app.use(express.static(path.join(import.meta.dirname, '../frontend')))



const users = []
const JWT_SECRET = 'ssshhh'

//Middleware Auth
function auth(req,res,next){
    const tok = req.headers.authorization

    if(tok){
      try {
        const payload = jwt.verify(tok, JWT_SECRET)
        req.user = payload
        next()
    } 
    catch (error) {
        return res.status(404).json({error: error.message})
    }
    }else{
        return res.json({error: 'Unauthorized'})
    }
    
}

// Controllers
app.post('/signup', async function(req,res){
    const username = req.body.username 
    const password = req.body.password 

    if(!username || !password || password.length < 6){
        return res.status(404).json({error: 'Invalid username or password'})
    }
    const hashedPW = await bcrypt.hash(password,10)
    console.log(hashedPW)
    users.push({
        username:username,
        password: hashedPW
    })
    console.log('users signed up=' , users)

    res.status(200).json({
        message: 'Signed Up Successfully'
    })
})

app.post('/signin', async function(req,res){
    const username = req.body.username
    const password = req.body.password

    if(!username || !password){
        return res.status(404).json({error: 'Invalid username or password'})
    }
    const user = users.find(u => u.username === username)
    if(!user){
        return res.status(401).json({error:'Invalid username or password'})
    }
    //check if pw is corrrect
    const ok = await bcrypt.compare(password, user.password)
    console.log(ok)
    if(!ok){
        return res.status(401).json({error:'Invalid username or password'})
    }

    const tok = jwt.sign({username: user.username}, JWT_SECRET)

    res.json({message:'Signed In Successfully',
            token: tok})
})

app.get('/me', auth, function (req,res){
    const user = users.find(u => u.username === req.user.username)
    if(!user){
        return res.status(404).json({error: 'user not found'})
    }
    res.json({
        username: user.username,
        password: user.password
    })
})



app.listen(3000,()=>{
    console.log('app listenin at http://localhost:3000')
})