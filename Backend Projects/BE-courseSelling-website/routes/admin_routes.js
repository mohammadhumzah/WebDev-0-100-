import express from 'express'
import {adminLogin, adminSignup, createCourse, deleteCourse, addContent} from '../controllers/admin_controller.js'
const adminRouter = express.Router()

adminRouter.post('/signup', adminSignup)
adminRouter.post('/signin', adminLogin)
adminRouter.post('/create', createCourse)
adminRouter.delete('/course/delete', deleteCourse)
adminRouter.post('/course/content', addContent)

export default adminRouter