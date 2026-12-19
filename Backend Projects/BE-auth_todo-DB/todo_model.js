import mongoose from "mongoose";    

const todoSchema = new mongoose.Schema(                 //mongoose.schema(fields,options)

    {description: {type: String, required: true}, completed: {type: Boolean, default: false},       
    userId: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true}}, 
    
    {timestamps:true, versionKey:false}
)

const Todo = mongoose.model('Todo', todoSchema)

export default Todo