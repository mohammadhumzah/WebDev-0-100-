import express from 'express'
import { buyCourse, previewAllCourses } from '../controllers/course_controller.js'
import { userAuth } from '../middlewares/user_auth.js'

const courseRouter = express.Router()

courseRouter.post('/buy', userAuth, buyCourse )
courseRouter.get('/preview', previewAllCourses)

export default courseRouter