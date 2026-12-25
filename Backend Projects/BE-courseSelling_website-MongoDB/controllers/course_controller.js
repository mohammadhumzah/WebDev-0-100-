import Course from "../models/course_model.js"
import Purchase from "../models/purchase_model.js"

async function buyCourse(req,res){
    const userId = req.user.userId
    const courseId = req.body.courseId

    try {

          // Check to see if the user is buying a deleted course 
          const course = await Course.find({ courseId:courseId, isDeleted:{$ne: true}})
          if(!course){
               return res.status(409).json({message:'This course doesnt exist'})
             }

         await Purchase.create({
         userId: userId,
         courseId: courseId
    })
         res.status(200).json({message: 'Purchase completed successfully'})
    } 
    
    catch (error) {
     // Error coming because if user already had bought that course, purchaseschema index unique true would throw error 11000
         if(error.status === 11000){
          res.status(409).json({error: 'You have already bought this course'})
         }
         else{console.log(error.message)
         res.status(500).json({Error: 'Could not complete purchase'})}        
    }
   
}

async function previewAllCourses(req,res){
    try {
         const courses = await Course.find({ isDeleted: {$ne: true} })
         res.status(200).json(courses)
    } catch (error) {
        console.log(error.message)
        res.status(500).json({error: 'Couldnt display all courses'})
    }
   
}

export {buyCourse, previewAllCourses}