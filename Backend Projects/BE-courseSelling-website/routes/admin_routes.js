import express from 'express'
import {adminLogin, adminSignup, createCourse, deleteCourse, editContent} from '../controllers/admin_controller.js'
import { adminAuth } from '../middlewares/admin_auth.js'
const adminRouter = express.Router()

adminRouter.post('/signup', adminSignup)
adminRouter.post('/signin', adminLogin)
adminRouter.post('/create', adminAuth, createCourse)
adminRouter.delete('/course', adminAuth, deleteCourse)
adminRouter.put('/course',adminAuth, editContent)

export default adminRouter