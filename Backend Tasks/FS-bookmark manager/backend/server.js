import express from 'express'
import cors from 'cors'
import {addBookmark, deleteBookmark, deleteAllBookmarks, displayAll, searchBookmark, updateBookmark} from './routes/bookmarks.js'

const app = express()
const PORT = 3000

app.use(express.json())
app.use(cors())

// Route to display all bookmarks

app.get('/bookmarks', displayAll)

// Route to add a bookmark

app.post('/bookmarks', addBookmark)

// Route to delete a bookmark based on id

app.delete('/bookmarks/:id', deleteBookmark)

// Route to delete all bookmarks

app.delete('/bookmarks', deleteAllBookmarks)

// Route to search a bookmark

app.get('/bookmarks/search', searchBookmark)

// Route to fav/unfavn and update a bookmark

app.patch('/bookmarks/:id', updateBookmark)



// app.patch('/bookmarks/:id', updateBookmark)

/*
function updateBookmark(){

     const id = req.params.id
     const favUpdated = req.body.favorite
     const description = req.body.description?.trim()

     const bookmark = bookmarks.find(b => b.id === id)
     if(typeof favUpdated === 'boolean'){
        bookmark.favorite = favUpdated
     }
    
    if (description != undefined){
         bookmark.description = description
         console.log('edited bookmarks are=', bookmarks
    }
}

*/



app.listen(PORT,()=>{
    console.log(`App listenin at port http://localhost:${PORT}`)
})
