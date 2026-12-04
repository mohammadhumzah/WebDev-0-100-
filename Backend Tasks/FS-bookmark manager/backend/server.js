import express from 'express'
import cors from 'cors'
import {addBookmark, deleteBookmark, deleteAllBookmarks} from './routes/bookmarks.js'

const app = express()
const PORT = 3000

app.use(express.json())
app.use(cors())

// Route to add a bookmark

app.post('/bookmarks', addBookmark)

// Route to delete a bookmark based on id

app.delete('/delete/:id', deleteBookmark)

// Route to delete all bookmarks

app.delete('/delete', deleteAllBookmarks)



app.listen(PORT,()=>{
    console.log(`App listenin at port http://localhost:${PORT}`)
})
