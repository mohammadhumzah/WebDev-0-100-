import express from 'express'
import { registerUser, loginUser, userPurchases } from '../controllers/user_controller.js'
import { userAuth } from '../middlewares/user_auth.js'

const userRouter = express.Router()

userRouter.post('/signup', registerUser)
userRouter.post('/login', loginUser)
userRouter.get('/purchases', userAuth, userPurchases)

export default userRouter