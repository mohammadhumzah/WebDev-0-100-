import mongoose from "mongoose";

const todosSchema = new mongoose.Schema(
    {
        description: {type: String, required: true},
        completed: {type: Boolean, default: false}
    }
)

// creates collection called todos(collection name comes from string) in db(which comes from mongooseurl)
const Todo = mongoose.model('Todos', todosSchema)   

export default Todo