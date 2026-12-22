import express from 'express'
import 'dotenv/config'
import cookieParser from 'cookie-parser'

import userRouter  from './routes/user_routes.js'
import courseRouter from './routes/course_routes.js'
import adminRouter from './routes/admin_routes.js'
import connectDB from './db.js'

const app = express()
app.use(express.json())
app.use(cookieParser())

app.use('/api/v1/user', userRouter)
app.use('/api/v1/courses', courseRouter)
app.use('/api/v1/admin', adminRouter)

await connectDB()
console.log('---Now we can start server----')
 

app.listen(process.env.PORT, () => {
    console.log(`App listening at http://localhost:${process.env.PORT}`)
})
