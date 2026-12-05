import express from 'express'
import cors from 'cors'
import {addBookmark, deleteBookmark, deleteAllBookmarks, displayAll, searchBookmark, updateBookmark, editBookmark} from './routes/bookmarks.js'

const app = express()
const PORT = 3000

app.use(express.json())
app.use(cors())

// Route to display all bookmarks

app.get('/bookmarks', displayAll)

// Route to add a bookmark

app.post('/bookmarks', addBookmark)

// Route to delete a bookmark based on id

app.delete('/delete/:id', deleteBookmark)

// Route to delete all bookmarks

app.delete('/delete', deleteAllBookmarks)

// Route to search a bookmark

app.get('/bookmarks/search', searchBookmark)

// Route to fav/unfav a bookmark

app.patch('/bookmarks/update/:id', updateBookmark)


// Route to edit bookmark

app.patch('/bookmarks/update/description/:id', editBookmark)



app.listen(PORT,()=>{
    console.log(`App listenin at port http://localhost:${PORT}`)
})
