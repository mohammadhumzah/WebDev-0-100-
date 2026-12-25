import express from 'express'
import { buyCourse, previewAllCourses } from '../controllers/course_controller.js'
import { userAuth } from '../middlewares/user_auth.js'
import { rateLimitChecker } from '../middlewares/rate_limiter.js'

const courseRouter = express.Router()

courseRouter.post('/buy', userAuth, rateLimitChecker, buyCourse )
courseRouter.get('/preview', previewAllCourses)

export default courseRouter