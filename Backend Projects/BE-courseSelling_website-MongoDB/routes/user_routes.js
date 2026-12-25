import express from 'express'
import { registerUser, loginUser, userPurchases, errorMiddleware } from '../controllers/user_controller.js'
import { userAuth } from '../middlewares/user_auth.js'
import { rateLimitChecker, authLimitChecker } from '../middlewares/rate_limiter.js'

const userRouter = express.Router()

userRouter.post('/signup', authLimitChecker, registerUser)
userRouter.post('/login', authLimitChecker, loginUser)
userRouter.get('/purchases', userAuth, rateLimitChecker, userPurchases)

userRouter.use(errorMiddleware)

export default userRouter   