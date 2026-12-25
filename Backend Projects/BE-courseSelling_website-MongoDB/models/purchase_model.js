import mongoose from "mongoose";

const ObjectId = mongoose.Schema.Types.ObjectId


const purchaseSchema = new mongoose.Schema({
    courseId: {type: ObjectId, ref: 'Course'},
    userId: {type: ObjectId, ref: 'User'}
})

purchaseSchema.index({userId: 1, courseId:1}, {unique:true})        // No user is allowed to have same course twice, throws 11000

const Purchase = mongoose.model('Purchase', purchaseSchema)

export default Purchase