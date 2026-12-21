import express from 'express'
import 'dotenv/config'
import cookieParser from 'cookie-parser'


import connectDB from './utils/db.js'
import router from './routes/router.js'


const app = express() 
app.use(express.json())
app.use(cookieParser())


app.use('/todo-app/api/', router )


await connectDB()

console.log('--Now we can start the server--')

app.listen(process.env.PORT, () => {
    console.log(`Server Listening at http://localhost:${process.env.PORT}/todo-app/api/`)
})