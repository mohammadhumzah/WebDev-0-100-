import express from 'express'
import {adminLogin, adminSignup, createCourse, deleteCourse, editContent} from '../controllers/admin_controller.js'
const adminRouter = express.Router()

adminRouter.post('/signup', adminSignup)
adminRouter.post('/signin', adminLogin)
adminRouter.post('/create', createCourse)
adminRouter.delete('/course', deleteCourse)
adminRouter.put('/course', editContent)

export default adminRouter