import mongoose from "mongoose";
import bcrypt from 'bcrypt'

const userSchema = new mongoose.Schema({
    username: {type: String, required:true, unique:true},
    password: {type: String, required: true}
})

// Hook before saving a user, hash the password
userSchema.pre('save', async function() {

    if(this.isModified('password')){
        this.password = await bcrypt.hash(this.password, 10)
    }
})

const User = mongoose.model('User', userSchema)

export default User