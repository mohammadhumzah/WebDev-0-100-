import mongoose from "mongoose";
const ObjectId = mongoose.Schema.Types.ObjectId

const courseSchema = new mongoose.Schema({
    title: {type:String, required:true},
    description: String,
    price: {type: Number, default: 0},
    imageUrl: String,
    creatorId: {type: ObjectId, ref:'Admin'} ,            // coming from admin _id
    isDeleted:{type:Boolean, default: false}
})

courseSchema.index({creatorId:1})

const Course = mongoose.model('Course', courseSchema )

export default Course