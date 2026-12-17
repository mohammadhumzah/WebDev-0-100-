import mongoose from "mongoose";
import 'dotenv/config'

const db = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log('Connected to DB successfully')
    } catch (error) {
        console.log('Could not Connect to DB')
    }
}

export default db