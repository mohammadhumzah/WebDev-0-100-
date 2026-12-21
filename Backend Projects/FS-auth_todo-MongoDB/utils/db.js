import mongoose from "mongoose";
import 'dotenv/config'

const connectDB = async function(){

    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log('-.-.-.-.Connected to DB successfully.-.-.-.-')
    } catch (error) {
        console.error(error.message)
        process.exit(1)
    }
}

export default connectDB