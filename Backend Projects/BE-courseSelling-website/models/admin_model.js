import mongoose from "mongoose";

const adminSchema = new mongoose.Schema({
    username: {type: String, required:true, unique:true},
    password: {type: String, required: true},
    firstName: {type:String, required:true},
    lastName: {type:String}
})

const Admin = mongoose.model('Admin', adminSchema)

export default Admin