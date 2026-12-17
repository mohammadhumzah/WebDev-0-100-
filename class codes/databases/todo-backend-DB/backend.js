import express from 'express'
import dotenv from 'dotenv'             // or could write import 'dotenv/config' for both lines
dotenv.config()
import db from './db.js'


const app = express()
app.use(express.json())











await db.connect()            // this runs first and calls mongoose.connect, needs await else it will run code below it, app.listen
                              // which means server will start accepting requests and db would not have connected
app.listen(process.env.PORT, () => {
    console.log(`App listenin at http://localhost:${process.env.PORT}` )
})