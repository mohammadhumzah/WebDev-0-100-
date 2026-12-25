import User from "../models/user_model.js"
import Purchase from "../models/purchase_model.js"
import crypto from 'node:crypto'

import z from 'zod'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

async function registerUser(req,res,next){
    const reqBody = z.object({
        username: z.string('Not a string').trim().min(4, 'too small'),
        password: z.string('Not a string').trim().min(4, 'too small')
    })

    const zodResponse = reqBody.safeParse(req.body);
    if (zodResponse.success === false) {
        return res.status(400).json({ Error: zodResponse.error.issues[0].message });
        }
    
    const {username,password} = zodResponse.data

    try {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(409).json({ error: 'User already exists' });
        }

        const user = await User.create({
                username: username,
                password: password,
                });
        console.log(user);
        res.status(201).json({message:'Signed up successfully'})
    }    
    catch (error) {
        next(error)
    }

}

async function loginUser(req,res,next){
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
            return res.status(404).json({error:'User doesnt exist'})}

         const isOk = await bcrypt.compare(password, user.password)
         if(!isOk){
            return res.status(400).json({error:'Invalid username or password'})
         }
         
         // Create session token
         const sessionToken = crypto.randomBytes(16).toString('hex');
         user.sessionToken = sessionToken
         await user.save()
         
         //Return Response
         res.cookie("token", sessionToken)
         res.status(200).json({message: 'Signed in successfully', sessionToken: sessionToken})
    } catch (error) {
        next(error)
    }

}

async function userPurchases(req,res,next){
   
    try {
        const userCourses = await Purchase.find({userId:req.user.userId}).populate('courseId')
        res.status(200).json(userCourses)
    } catch (error) {
        next(error)
    }
}

// Error Handling Middleware
function errorMiddleware(error,req,res,next){
    console.log(error.message)
    res.status(error.status || 500).json({error: error.status = 500 ? 'Something went wrong' : error.message})
}

export { registerUser, loginUser, userPurchases, errorMiddleware }