import crypto from "node:crypto"; 
import { type } from "node:os";

let bookmarks = []          // [{id: '1heuf', description: 'url.com', category: sports, favorite:false}]

function addBookmark(req,res){
    const {bookmark,category} = req.body
    if(typeof bookmark !== 'string' || !bookmark.trim()){
        return res.status(400).json({error:'Please enter valid bookmark'})
    }
    
    const newBookmark = {
        id: crypto.randomUUID(),
        description: bookmark,
        category: (typeof category === 'string' && category.trim()) || 'default',
        favorite: false
    }
    bookmarks.push(newBookmark)
    console.log('Bookmarks array =', bookmarks)

    res.status(201).json({
        message: 'Bookmark Added',
        bookmarkobj: newBookmark
    })
}

function deleteBookmark(req,res){
    const id = req.params.id
    const index = bookmarks.findIndex(b => b.id === id)
    if(index === -1){
        return res.status(400)({error:"Bookmark couldnt be deleted"})
    }
    bookmarks.splice(index,1)
    res.status(200).json({message:'deleted succesfully'})

}

function deleteAllBookmarks(req,res){
    bookmarks = []
    res.status(200).json({message:'Deleted all successfully'})
}

function displayAll(req,res){
    res.status(200).json({
        message: 'Here are your existing bookmarks',
        allBookmarks: bookmarks
    })
}

function searchBookmark(req,res){
    const q = req.query.q
    console.log(q)
    if(!q){
        return res.status(404).json({error:'Couldnt find that'})
    }
    const filteredBookmarks = bookmarks.filter(b => b.description.toLowerCase().includes(q.toLowerCase()) || b.category.toLowerCase().includes(q.toLowerCase()))
    console.log('Filtered bookmarks are=', filteredBookmarks)
    res.status(200).json({filteredBookmarks: filteredBookmarks})
}

function updateBookmark(req,res){
    const id = req.params.id
    const favUpdated = req.body.favorite
    const bookmark = bookmarks.find(b => b.id === id)
    if(!bookmark){
        return res.status(400).json({error:'Bad Input'})
    }
    if(typeof favUpdated === 'boolean'){
        bookmark.favorite = favUpdated
    }
    res.status(200).json({bookmark})
    
}

function editBookmark(req,res){
    const id = req.params.id
    const description = req.body.description?.trim()
    if(!description){
         return res.status(404).json({error:'Enter value to update'})
    }
    
    const bookmark = bookmarks.find(b => b.id === id)
    if(!bookmark){
        return res.status(404).json({error:'Enter value to update'})
    }
    bookmark.description = description
    console.log('edited bookmarks are=', bookmarks)
    res.status(200).json({bookmark})
}

export {addBookmark,deleteBookmark, deleteAllBookmarks, displayAll, searchBookmark, updateBookmark, editBookmark}