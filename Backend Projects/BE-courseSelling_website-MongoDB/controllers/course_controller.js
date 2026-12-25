import Course from "../models/course_model.js"
import Purchase from "../models/purchase_model.js"

async function buyCourse(req,res){
    const userId = req.user.userId
    const courseId = req.body.courseId

    try {
         await Purchase.create({
         userId: userId,
         courseId: courseId
    })

         res.status(200).json({message: 'Purchase completed successfully'})
    } catch (error) {
         console.log(error.message)
         res.status(500).json({Error: 'Could not complete purchase'})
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