import express from 'express'
import 'dotenv/config'
import cookieParser from 'cookie-parser'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import z from 'zod'

import connectDB from './db.js'
import User from './user_model.js'
import Todo from './todo_model.js'

const app = express() 
app.use(express.json())
app.use(cookieParser())
app.use('/todos',auth)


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

    /* Input Validation using Zod
       i want ideally req.body to look like;
       req.body = {
                username: string,
                password: string
       } 
      So next we describe this schema in a zod object which tells zod what we expect
      Next zod parses the data user sent against what we told we expect using parse and safeParse
      Then we do {username,password} = req.body we would guarantee have correct format so no need of ??

    */
    const requiredBody = z.object({
                username: z.string().min(8, 'Too small email'),
                password: z.string().min(3,'too small password')
    })

    const zodResponse = requiredBody.safeParse(req.body)
    if(zodResponse.success === false){
        return res.status(400).json({issues:zodResponse.error.issues[0].message})
    }
    // Guaranteed correct format of data
    const {username,password} = zodResponse.data 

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
     const requiredBody = z.object({
                username: z.string().min(8),
                password: z.string()
    })

    const zodResponse = requiredBody.safeParse(req.body)
    if(zodResponse.success === false){
        return res.status(400).json({error:zodResponse.error})
    }

     const{username,password} = zodResponse.data

    try {
         const user = await User.findOne({username:username})
         if(!user){
            return res.status(400).json({error:'User doesnt exist'})}

         const isOk = await bcrypt.compare(password, user.password)
         if(!isOk){
            return res.status(400).json({error:'Invalid username or password'})
         }
         
         const token = jwt.sign({userId:user._id}, process.env.JWT_SECRET, { expiresIn: '5m' })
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
app.get('/logout',auth, async function(req,res){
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
app.post('/todos', async function(req,res){

    // Input Validation needed
    const requiredBody = z.object({
        description: z.string().trim().min(1)
    })
    const zodResponse = requiredBody.safeParse(req.body)
    if(!zodResponse.success){
        return res.status(400).json({error:'Bad Input'})
    }

    const {description} = zodResponse.data
    console.log(description)

    try {
        const todo = await Todo.create({description: description, userId: req.user.userId})
        console.log(todo)
        res.status(201).json(todo)

    } catch (error) {
        return res.status(500).json({error:error.message})
    }
})

// Route to delete a todo based on id
app.delete('/todos/:id', async function(req,res){
    try {
        await Todo.findOneAndDelete({ _id: req.params.id, userId: req.user.userId })
        res.status(200).json({message:'deleted successfully'})
    } catch (error) {
        console.error(error.message)
        res.status(500).json('Couldnt delete that')
    }
})

// Route to delete all todos
app.delete('/todos', async function(req,res){
    try {
        await Todo.deleteMany({userId:req.user.userId})
        res.status(200).json({message:'Deleted all successfully'})
    } catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Internal server error'})
    }
})

// Route to update a todo
app.patch('/todos/:id', async function(req,res) {
    
    const updateTodoSchema = z.object({
                description: z.string().trim().min(1).optional(),
                completed: z.boolean().optional()
                }).refine(
                            (data) => data.description !== undefined || data.completed !== undefined,
                            { message: 'Provide at least one field to update' }
                        );

    const result = updateTodoSchema.safeParse(req.body);
    if (!result.success) {
        return res.status(400).json({ errors: result.error.issues });
        }
    
    
    const{description,completed} = result.data
    try {
        const todo = await Todo.findOne({_id:req.params.id, userId:req.user.userId})
        if (!todo) return res.status(404).json({ error: 'Todo not found' })

        if(description !==undefined) todo.description = description
        if(completed !== undefined) todo.completed = completed
        await todo.save()
        res.status(201).json({message:'Updated successfully', updatedTodo: todo})
    } 
    catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Could not update todo'})
    }
    
})

app.use((req,res)=>{
    res.status(404).json({error:'Not found'})
})


await connectDB()

console.log('--Now we can start the server--')

app.listen(process.env.PORT, () => {
    console.log(`Server Listening at http://localhost:${process.env.PORT}`)
})