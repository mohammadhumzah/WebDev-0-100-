import express from 'express'
import {adminLogin, adminSignup, adminCourses, createCourse, deleteCourse, editContent, adminErrorMiddleware} from '../controllers/admin_controller.js'
import { adminAuth } from '../middlewares/admin_auth.js'
import { authLimitChecker} from '../middlewares/rate_limiter.js'
const adminRouter = express.Router()

adminRouter.post('/signup', authLimitChecker, adminSignup)
adminRouter.post('/signin',authLimitChecker, adminLogin)
adminRouter.get('/courses', adminAuth, adminCourses)
adminRouter.post('/create', adminAuth, createCourse)
adminRouter.delete('/course/:id', adminAuth, deleteCourse)
adminRouter.put('/course/:id',adminAuth, editContent)

adminRouter.use(adminErrorMiddleware)

export default adminRouter