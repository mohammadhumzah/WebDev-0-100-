import express from 'express'
import cors from 'cors'
import {addBookmark, deleteBookmark} from './routes/bookmarks.js'

const app = express()
const PORT = 3000

app.use(express.json())
app.use(cors())

// Route to add a bookmark

app.post('/bookmarks', addBookmark)

// Route to delete a bookmark based on id

app.delete('/delete/:id', deleteBookmark)



app.listen(PORT,()=>{
    console.log(`App listenin at port http://localhost:${PORT}`)
})
