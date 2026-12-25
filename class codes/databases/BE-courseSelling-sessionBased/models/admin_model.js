import mongoose from "mongoose";
import bcrypt from 'bcrypt'

const adminSchema = new mongoose.Schema({
    username: {type: String, required:true, unique:true},
    password: {type: String, required: true},
    sessionToken:{type:String}
})

// Before password is saved, run this
adminSchema.pre('save', async function(){
    if(this.isModified('password')){
       this.password = await bcrypt.hash(this.password, 10)
    }
})

const Admin = mongoose.model('Admin', adminSchema)

export default Admin