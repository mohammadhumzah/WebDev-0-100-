import crypto from "node:crypto"; 
import { type } from "node:os";

let bookmarks = []          // [{id: '1heuf', description: 'url.com', category: sports}]

function addBookmark(req,res){
    const {bookmark,category} = req.body
    if(typeof bookmark !== 'string' || !bookmark.trim()){
        return res.status(400).json({error:'Please enter valid bookmark'})
    }
    
    const newBookmark = {
        id: crypto.randomUUID(),
        description: bookmark,
        category: (typeof category === 'string' && category.trim()) || 'default'
    }
    bookmarks.push(newBookmark)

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
    return res.status(200).json({message:'deleted succesfully'})

}

function deleteAllBookmarks(req,res){
    bookmarks = []
    res.status(200).json({message:'Deleted all successfully'})
}

export {addBookmark,deleteBookmark, deleteAllBookmarks}