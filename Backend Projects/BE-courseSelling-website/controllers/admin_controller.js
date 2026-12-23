import Admin from "../models/admin_model.js"
import Course from "../models/course_model.js"
import z from 'zod'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

async function adminSignup(req,res){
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
        const existingAdmin = await Admin.findOne({ username });
        if (existingAdmin) {
            return res.status(409).json({ error: 'Admin already exists' });
        }

        const admin = await Admin.create({
                username: username,
                password: password
                });
        console.log(admin);

        res.status(201).json({message:'Signed up successfully'})
    }    
    catch (error) {
        console.log(error.message)
        res.status(500).json({error: 'Could not sign-up'})
    }
}

async function adminLogin(req,res){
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
         const admin = await Admin.findOne({username:username})
         if(!admin){
            return res.status(404).json({error:'Admin doesnt exist'})}

         const isOk = await bcrypt.compare(password, admin.password)
         console.log(isOk)
         if(!isOk){
            return res.status(400).json({error:'Invalid username or password'})
         }
         
         const token = jwt.sign({adminId:admin._id}, process.env.JWT_SECRET, { expiresIn: '20m' })
         const cookieOptions= {
            httpOnly: true,
            secure:true,
            maxAge: 20 * 60 * 1000
         }
         res.cookie("token", token, cookieOptions)
         res.status(200).json({message: 'Signed in successfully', token: token})
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({error:'Could not signin'})
    }

}

async function createCourse(req,res){
    const creatorId = req.admin.adminId
    const reqBody = z.object({
        title: z.string().trim().min(3, 'Too small'),
        description: z.string().min(50).optional(),
        price: z.number().optional(),
        imageUrl: z.string().optional()
        })

    const zodResponse = reqBody.safeParse(req.body)
    if(zodResponse.success === false){
        return res.status(400).json({error: zodResponse.error.issues[0].message})       // issues is an array of objects whose first objet has message key
    }

    const {title,description,price,imageUrl} = zodResponse.data
    try {
        const course = await Course.create({
        title: title,
        description:description,
        price:price,
        imageUrl:imageUrl,
        creatorId: creatorId

    })
        res.status(201).json({message:'Course Added Successfully', Title: course.title})
    } catch (error) {
        console.log(error.message)
        res.status(500).json({error: 'could not create that'})
    }
    
}

async function deleteCourse(req,res){

}

async function editContent(req,res) {

}


export {adminLogin, adminSignup, createCourse, deleteCourse, editContent}