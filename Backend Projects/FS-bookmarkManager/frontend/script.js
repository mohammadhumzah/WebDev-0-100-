const bookmarkURL = document.getElementById('bookmark-url')
const bookmarkCategory = document.getElementById('bookmark-category')
const addBttn = document.getElementById('add-bookmark-btn')
const bookmarkList = document.getElementById('bookmark-list')
const delAllbttn = document.getElementById('del-all')
const searchButt = document.getElementById('search')
const searchInput = document.getElementById('search-input')
const updateBookmarkVal = document.getElementById('update-bookmark')
const API_URL = 'http://localhost:3000'

function addBookmarkToDom(wholeBookmark){
    const li = document.createElement('li')
    const text = document.createElement('span')

    if(isValidUrl(wholeBookmark.description)){
        const anchor = document.createElement('a')
        anchor.href = wholeBookmark.description
        anchor.textContent = `${wholeBookmark.description} (${wholeBookmark.category})`
        anchor.target = '_blank'
        anchor.rel = 'noopener'
        text.appendChild(anchor)
        
    }
    else{
        text.textContent = `${wholeBookmark.description} (${wholeBookmark.category})`
    }

    if(wholeBookmark.favorite){text.classList.add('favorite')} 
    
    const favBtn = document.createElement('button')
    favBtn.textContent = '♥'
    favBtn.addEventListener('click', async () => {
        const newState = !text.classList.contains('favorite')
        try {
            const response = await axios.patch(`${API_URL}/bookmarks/${wholeBookmark.id}`, { favorite: newState })
            text.classList.toggle('favorite', response.data.bookmark.favorite)
        } catch (error) {
            console.error(error)
            alert('Something went wrong')
        }
    })

    text.addEventListener('click', async()=>{
        try {
            const value = updateBookmarkVal.value
            if(!value)return 
            const response = await axios.patch(`${API_URL}/bookmarks/${wholeBookmark.id}`, { description: value })
            if(response.status === 200){
                text.innerText = `${response.data.bookmark.description} (${response.data.bookmark.category})`
            }
        } catch (error) {
            alert(error.response?.data?.error)
        }
    })
    
    const delBttn = document.createElement('button')
    delBttn.innerText = 'x'
    li.append(text,favBtn,delBttn)

    delBttn.addEventListener('click', async() => {
        try {
            const response = await axios.delete(`${API_URL}/bookmarks/${wholeBookmark.id}`)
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
        const response = await axios.delete(`${API_URL}/bookmarks`)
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


async function displayAll(){
    try {
        const response = await axios.get(`${API_URL}/bookmarks`)
        if(response.status === 200){
            const allBookmarks = response.data.allBookmarks
            allBookmarks.forEach(b => addBookmarkToDom(b))
        }
        
    } catch (error) {
        console.error('Couldn\'t\' fetch your bookmarks or bookmarks dont exist yet')
    }
}


searchButt.addEventListener('click', async()=>{
    try {
        const searchValue = searchInput.value.trim()
        console.log(searchValue)
        const response = await axios.get(`${API_URL}/bookmarks/search`, {params:
            {q: searchValue}
        })

        if(response.status === 200){
         bookmarkList.innerHTML = ''
         response.data.filteredBookmarks.forEach(b => addBookmarkToDom(b))
        }
    } catch (error) {
        console.error(error)
        alert(error.response?.data?.error)
    }
})


function isValidUrl(text) {
    try {
        const u = new URL(text)
        return u.protocol === 'http:' || u.protocol === 'https:'
    } catch {
        return false
    }
}

displayAll()