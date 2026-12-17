import express from 'express'
import dotenv from 'dotenv'             // or could write import 'dotenv/config' for both lines
dotenv.config()
import db from './db.js'
import Todo from './model_todos.js'


const app = express()
app.use(express.json())


app.post('/todos', async (req,res) => {
    const description = req.body.description
    const completed = req.body.completed

    try {
        const todo = await Todo.create({
            description: description,
            completed: completed
        })
        res.status(201).json(todo)
    } 
    catch (error) {
        return res.status(500).json({error:'Couldnt do that'})
    }
})

app.get('/todos', async (req,res) => {
    try {
        const todos = await Todo.find()
        console.log(todos)
        res.status(200).json(todos)
    } catch (error) {
        console.log(error.message || 'Could not get that')
    }
})

app.delete('/todos/:id', async (req,res) => {
    try {
        await Todo.findByIdAndDelete(req.params.id)
        res.status(200).json({message:'done'
        })
    } 
    catch (error) {
        console.log(error.message)
        res.status(500).message({error: 'Could not delete that'})
    }
     
})

app.delete('/todos', async (req, res) => {
    try {
        await Todo.deleteMany()
        const todos = await Todo.find()
        console.log(todos)
        res.status(200).json({message:'deleted all successfully'})
    } catch (error) {
        console.log(error.message)
        res.status(500).message({error: 'Could not delete that'})
    }
})

app.patch('/todos/:id', async (req,res) => {
    const {description,completed} = req.body

    try {
        const todo = await Todo.findByIdAndUpdate(
            req.params.id,
            {description: description, completed: completed},
            { returnDocument: 'after', runValidators: true }
        )
        console.log(todo)
        res.status(201).json(todo)
    } catch (error) {
        res.status(500).json({error:'Not updated'})
    }
})

// app.patch('/todos/:id', async (req,res) => {
//      const updatedDescription = req.body.description
//      const updatedCompletion = req.body.completion
//     try {
//         const todo = await Todo.findById(req.params.id)
//         if(!todo){
//             return res.status(400).json({error:'Could not find todo to be updated'})}
        
//         if(updatedDescription !== undefined){
//             todo.description = updatedDescription
//         }
//         if(updatedCompletion !== undefined){
//             todo.completion = updatedCompletion
//         }
//         await todo.save()
//         return res.status(201).json({updatedTodo: todo})
       
//     } catch (error) {
//         res.status(500).json('couldnt update')
//     }
// })

await db()                   // this runs first and calls mongoose.connect, needs await else it will run code below it, app.listen
                              // which means server will start accepting requests and db would not have connected
console.log('---------Now we can start server------')                             
app.listen(process.env.PORT, () => {
    console.log(`App listenin at http://localhost:${process.env.PORT}` )
})