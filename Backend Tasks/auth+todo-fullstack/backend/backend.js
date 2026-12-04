import express from 'express'
import cookieParser from 'cookie-parser'
import jwt from 'jsonwebtoken'
import path from 'path'
import bcrypt from 'bcrypt'

const app = express()

app.use(express.json())
app.use(cookieParser())
app.use(express.static(path.join(import.meta.dirname, '../frontend')))

let users = []                                // To store user data as [{username: 'humzah', password:123}, {username:'namo, password:bi12}]
let todos = []                            // That users todos [id: gd4uee, description: 'hey', completed:false, owner:h]
const JWT_SECRET = 'ssshhh'

// Middleware
async function auth(req,res,next){
     const tok = req.cookies.token
    console.log("cookie jar has:",tok)

    if(tok){
      try {
        const payload = jwt.verify(tok, JWT_SECRET)
        req.user = payload
        console.log(req.user)
        next()
    } 
    catch (error) {
        return res.status(404).json({error: error.message})
    }
    }else{
        return res.status(401).json({error: 'Unauthorized'})
    }
    
}

// Signup and Signin Routes
app.post('/signup', async (req,res) => {
    const username = req.body.username 
    const password = req.body.password 

    if(!username || !password){
        return res.status(401).json({error: 'Invalid username or password'})
    }
   const user = users.find(u => u.username === username)
   
   
   if(!user){
        const hashedPW = await bcrypt.hash(password,10)
        console.log(hashedPW)
        users.push({
            username:username,
            password: hashedPW
        })
        console.log('users array has=' , users)

        res.status(200).json({
            message: 'Signed Up Successfully'
        })
   }
   else{
    return res.status(401).json({error: 'Username already exists'})
   }
})

app.post('/signin', async function(req,res){
    const username = req.body.username
    const password = req.body.password

    if(!username || !password){
        return res.status(401).json({error: 'Invalid username or password'})
    }

    const user = users.find(u => u.username === username)
    if(!user){
        return res.status(401).json({error:'Invalid username or password'})
    }

    const ok = await bcrypt.compare(password, user.password)
    console.log(ok)
    if(!ok){
        return res.status(401).json({error:'Invalid username or password'})
    }
   
        const tok = jwt.sign({username: user.username}, JWT_SECRET, { expiresIn: '15m' })

        const cookieOptions = {
            secure: true,
            httpOnly: true,
            maxAge: 15 * 60 * 1000
        }

        res.cookie("token", tok, cookieOptions)
        res.status(200).json({message:'Signed In Successfully'
        })
   
})

app.get('/me', auth, (req,res) => {
    const user = users.find(u => u.username === req.user.username)
    console.log("user in /me =" , user)
    if(!user){
        return res.status(404).json({error: 'user not found'})
    }
    const mytodos = todos.filter(t => t.owner === req.user.username)
    res.json(mytodos)
})

app.post('/logout', function(req,res){
    res.clearCookie()
    res.status(200).json({message:'Logged Out Successfully'})
})

app.delete('/deleteacc', auth, function(req,res){
    const index = users.findIndex(u => u.username === req.user.username)
    if(index === -1){
        return res.status(401).json({error: 'user not found'})
    }
    res.clearCookie()
    users.splice(index,1)
    //also update todos array
    todos = todos.filter(t => t.owner !== req.user.username)
    console.log("updated todos are",todos)
    
    res.status(200).json({message:'Deleted Account Successfully'})

})

// route to add an todo 

app.post('/todos', auth, function(req,res){
    const value = req.body.value?.trim()

    if(!value){
        return res.status(404).json({error: 'value is required'})
    }
    const todoItem = {id: crypto.randomUUID(), description:value, completed: false, owner:req.user.username }

    todos.push(todoItem)
    console.log(todos)

    res.status(201).json({
        message: 'Todo added successfully',
        todo: todoItem

    })
})

// route to delete one todo

app.delete('/todos/:id', auth, (req,res) => {
    const id = req.params.id
    const username = req.user.username
    const index = todos.findIndex(i => i.id === id && i.owner === username)

    if(index === -1){
        return res.status(404).json({error: 'couldnt find that todo'})
    }

    todos.splice(index,1)
    res.status(200).json({message: 'deleted successfully'})

})

// route for updating a todo
app.patch('/todos/:id', (req,res) => {
    const id = req.params.id
    const {description,completed} = req.body
    
    const todo = todos.find(i => i.id === id)
    if(!todo){
        return res.status(400).json({error: 'could not find the todo'})
    }
    
    // if description is sent and that needs to be changed
    if(description !== undefined){
       const trimmed = description?.trim()
        if(!trimmed){
            return res.status(400).json({error: 'description cant be empty'})
        }
        todo.description = trimmed
    }

    //if completion status is sent and that needs to be changed
    if(completed !== undefined && typeof completed == 'boolean'){
        todo.completed = completed
    }

    res.status(200).json({wholeTodo: todo})

    
})

// route for searching a todo
app.get('/todos/search', auth, (req,res) => {
    const {q} = req.query
    const username = req.user.username
    if(!q){
        return res.status(400).json({error: 'query parameters missing'})
    } 

    const todo = todos.filter(t => t.description.toLowerCase().includes(q.toLowerCase()) && t.owner === username)
    console.log(todo)

    res.status(200).json(todo)
})

// route for deleting all todos
app.delete('/todos', (req,res) => {
    todos = []
    res.json({message: 'Cleared all successfully'})
})


app.listen(3000,()=>{
    console.log('app listenin at http://localhost:3000')
})