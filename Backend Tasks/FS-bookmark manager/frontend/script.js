const bookmarkURL = document.getElementById('bookmark-url')
const bookmarkCategory = document.getElementById('bookmark-category')
const addBttn = document.getElementById('add-bookmark-btn')
const bookmarkList = document.getElementById('bookmark-list')
const delAllbttn = document.getElementById('del-all')
const API_URL = 'http://localhost:3000'

function addBookmarkToDom(wholeBookmark){
    const li = document.createElement('li')
    li.innerText = `${wholeBookmark.description} (${wholeBookmark.category})`

    const delBttn = document.createElement('button')
    delBttn.innerText = 'x'
    li.appendChild(delBttn)
    delBttn.addEventListener('click', async() => {
        try {
            const response = await axios.delete(`${API_URL}/delete/${wholeBookmark.id}`)
            if(response.status === 200){
                li.remove()
        }
        } catch (error) {
            alert('could not delete bookmark')
        }
        
    })

    bookmarkList.appendChild(li)
}

addBttn.addEventListener('click', async ()=>{
    const url = bookmarkURL.value.trim()
    const category = bookmarkCategory.value.trim()

    try {
        const response = await axios.post(`${API_URL}/bookmarks`, {bookmark:url,category: category})
        if(response.status === 201){
             const wholeBookObj = response.data.bookmarkobj
             addBookmarkToDom(wholeBookObj) 
             bookmarkURL.value = ''
             bookmarkCategory.value = ''
        }
       
    } catch (error) {
        console.error(error)
        alert('Could not add bookmark')
    }
})

delAllbttn.addEventListener('click', async ()=>{
    try {
        const response = await axios.delete(`${API_URL}/delete`)
        if(response.status === 200){
            const items = document.querySelectorAll('li')
            for(let i = 0 ;i < items.length; i++){
                items[i].remove()           // can use forEach or can use for let i of items which would give values directly
            }
        }
    } catch (error) {
        alert('couldnt delete bookmarks')
    }
})