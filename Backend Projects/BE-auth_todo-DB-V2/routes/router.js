import express from 'express'
import { auth } from '../middlewares/auth.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import z from 'zod'
import User from '../models/user_model.js'
import Todo from '../models/todo_model.js'
import crypto from 'node:crypto'
import 'dotenv/config'
import nodemailer from 'nodemailer'

const router = express.Router()
router.use('/todos',auth)

//Signup route
router.post('/register', async function(req,res){

    /* Input Validation using Zod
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
        // create verification token
        const verificationToken = crypto.randomBytes(16).toString('hex')
        const user = await User.create({username,password, verificationToken: verificationToken, expiresIn:Date.now() + 15 * 60 *1000,})
        console.log(user)

        // send this verification TOKEN with help of node mailer
        const transport = nodemailer.createTransport({
                             host: process.env.MAILTRAP_HOST,
                             port: process.env.MAILTRAP_PORT,
                             secure:false,
                            auth: {
                            user: process.env.MAILTRAP_USERNAME,
                            pass: process.env.MAILTRAP_PASSWORD
                            }
                        });
        
        const mailOptions = {
                            from: "anything@fake.com",
                            to: user.username,
                            subject: "Verification token for your account creation",
                            text: `please click on the link http://localhost:3000/todo-app/api/verify?verificationtoken=${verificationToken} `
                            }
        await transport.sendMail(mailOptions)
        res.status(201).json({message:'Please check your email'})
    } catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Could not signup'})
    }
    }
    else{
        res.status(400).json({error:'Username already taken'})
    }
    

})

router.get('/verify', async function (req,res){
    const verificationToken = req.query.verificationtoken
    console.log(verificationToken)
    if(!verificationToken){
        return res.status(400).json({error:'Invalid token'})
    }

    try {
        const user = await User.findOne({verificationToken:verificationToken, expiresIn: {$gt: Date.now()}})

         user.verificationToken = undefined
         user.isVerified = true
         user.expiresIn = undefined // removes the field from schema saves from ttl
         await user.save()
         res.status(200).json(user)
    } catch (error) {
        console.log(error.message)
        res.status(400).json(error.message)
    }

   
})
//Signin route
router.post('/signin', async function(req,res){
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

//Get user his todos
router.get('/me',auth, async function(req,res){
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
router.get('/logout',auth, async function(req,res){
    res.clearCookie('token')
    res.status(200).json({message:'Logged out successfully'})
})

// Delete account and user-todos
router.delete('/termination', auth, async function(req,res){

    try {
        await Todo.deleteMany({userId:req.user.userId})
        await User.findByIdAndDelete(req.user.userId)

        res.clearCookie('token')
        res.status(200).json({message:'deleted successfully'})
    } catch (error) {
        res.status(500).json({message:'couldnt delete successfully'})
    }
})

// Route to create a todo in DB
router.post('/todos', async function(req,res){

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
router.delete('/todos/:id', async function(req,res){
    try {
        await Todo.findOneAndDelete({ _id: req.params.id, userId: req.user.userId })
        res.status(200).json({message:'deleted successfully'})
    } catch (error) {
        console.error(error.message)
        res.status(500).json('Couldnt delete that')
    }
})

// Route to delete all todos at once
router.delete('/todos', async function(req,res){
    try {
        await Todo.deleteMany({userId:req.user.userId})
        res.status(200).json({message:'Deleted all successfully'})
    } catch (error) {
        console.error(error.message)
        res.status(500).json({error:'Internal server error'})
    }
})

// Route to update a todo
router.patch('/todos/:id', async function(req,res) {
    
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

export default router