import express from 'express'
import { buyCourse, previewAllCourses } from '../controllers/course_controller.js'

const courseRouter = express.Router()

courseRouter.post('/buy', buyCourse )
courseRouter.get('/preview', previewAllCourses)

export default courseRouter