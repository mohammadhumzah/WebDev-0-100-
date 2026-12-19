import express from 'express'
import 'dotenv/config'
import cookieParser from 'cookie-parser'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'


import connectDB from './db.js'
import User from './user_model.js'
import Todo from './todo_model.js'

const app = express()
app.use(express.json())
app.use(cookieParser())


//Middleware to validate the user
function auth(req,res,next){
    const token = req.cookies.token
    if(token){
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET)
            console.log('Payload has _id:', payload)
            req.user = payload
            next()
        } catch (error) {
            return res.status(401).json({error: 'Unauthorized'})
        }
    }
    else{
         return res.status(401).json({error: 'Unauthorized'})
    } 
}

// Signup route
app.post('/signup', async function(req,res){
    const {username,password} = req.body ?? {}
    if(typeof username !== 'string' || typeof password !== 'string'){
        return res.status(400).json({error:'Invalid Format'})
    }

    const user = await User.findOne({username:username})
    if(!user){
        try {
        const user = await User.create({username,password})
        res.status(201).json(user)
    } catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Could not signup'})
    }
    }
    else{
        res.status(400).json({error:'Username already taken'})
    }
    

})

// Signin route
app.post('/signin', async function(req,res){
    const{username,password} = req.body ?? {}
    if(!username || !password){
        return res.status(400).json({error:'Invalid username or password'})
    }

    try {
         const user = await User.findOne({username:username})
         if(!user){
            return res.status(400).json({error:'Invalid username or password'})}

         const isOk = await bcrypt.compare(password, user.password)
         if(!isOk){
            return res.status(400).json({error:'Invalid username or password'})
         }
         
         const token = jwt.sign({userId:user._id}, process.env.JWT_SECRET)
         const cookieOptions= {
            httpOnly: true,
            secure:true,
            maxAge: 5 * 60 * 1000
         }
         res.cookie("token", token, cookieOptions)
         res.status(200).json({message: 'Signed in successfully', token: token})
    } 
    catch (error) {
         console.error(error.message)
         return res.status(500).json({error:'Could not signin'})
    }
})

// Get user profile and his todos route
app.get('/me',auth, async function(req,res){
    try {
        const user = await User.findById(req.user.userId)
        if(!user){
            return res.status(404).json({error:'Doesnt exist'})
        }
        const todos = await Todo.find({userId:req.user.userId})
        res.status(200).json({todos:todos})

    } catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Internal server error'})
    }
})

// Log user out
app.get('/logout', async function(req,res){
    res.clearCookie('token')
    res.status(200).json({message:'Logged out successfully'})
})

// Route to delete user account and his todos 
app.delete('/termination', auth, async function(req,res){

    try {
        await Todo.deleteMany({userId:req.user.userId})
        await User.findByIdAndDelete(req.user.userId)

        res.clearCookie('token')
        res.status(200).json({message:'deleted successfully'})
    } catch (error) {
        res.status(500).json({message:'couldnt delete successfully'})
    }
})

// Route to create a todo
app.post('/todos', auth, async function(req,res){
    const {description} = req.body ?? {}
    if(!description){
        return res.status(400).json({error:'Invalid format'})
    }

    try {
        const todo = await Todo.create({description: description, userId: req.user.userId})
        console.log(todo)
        res.status(201).json(todo)

    } catch (error) {
        return res.status(500).json({error:'Couldnt do that'})
    }
})

// Route to delete a todo based on id
app.delete('/todos/:id',auth, async function(req,res){
    try {
        await Todo.findOneAndDelete({ _id: req.params.id, userId: req.userId })
        res.status(200).json({message:'deleted successfully'})
    } catch (error) {
        console.error(error.message)
        res.status(500).json('Couldnt delete that')
    }
})

// Route to delete all todos
app.delete('/todos',auth, async function(req,res){
    try {
        await Todo.deleteMany({userId:req.user.userId})
        res.status(200).json({message:'Deleted all successfully'})
    } catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Internal server error'})
    }
})

// Route to update a todo
app.patch('/todos/:id', auth,async function(req,res) {
    const {description,completed} = req.body ?? {}
    if(!description && !completed){
        return res.status(400).json({error:'Bad input'})
    }
    try {
        const todo = await Todo.findOne({_id:req.params.id, userId:req.user.userId})
        if (!todo) return res.status(404).json({ error: 'Todo not found' })

        if(description !==undefined) todo.description = description
        if(completed !== undefined) todo.completed = completed
        todo.save()
        res.status(201).json({message:'Updated successfully', updatedTodo: todo})
    } 
    catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Could not update todo'})
    }
    
})


await connectDB()

console.log('--Now we can start the server--')

app.listen(process.env.PORT, () => {
    console.log(`Server Listening at http://localhost:${process.env.PORT}`)
})