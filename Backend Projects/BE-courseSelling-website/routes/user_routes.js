import express from 'express'
import { registerUser, loginUser, userPurchases } from '../controllers/user_controller.js'

const userRouter = express.Router()

userRouter.post('/signup', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/purchases', userPurchases)

export default userRouter