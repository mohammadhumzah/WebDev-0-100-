import mongoose from "mongoose";
import dotenv from 'dotenv'
dotenv.config()

async function db(){
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log('Connected to DB successfully')
}   catch (error) {
        console.error(error.message, 'Failed to connect to db')
}
}

export default db





/*
Another way is to use .then
() => {
        mongoose.connect('mongodb+srv://admin:QwGsCgPEPEsKYUnA@cluster0.65rrciv.mongodb.net/backend_todos || process.env.MONGO_URL')
        .then( () => {console.log('Connected to db')}
        )

        .catch((error)) => {
            console.log('could not connect')
            }
    }
*/
