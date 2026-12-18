const inputVal = document.getElementById('todo-input')
const addBttn = document.getElementById('add-btn')
const todoItemsContainer = document.getElementById('todo-items-container')
const searchBttn = document.getElementById('search-bttn')
const searchInput = document.getElementById('search-input')
const delAll = document.getElementById('delete-all')
const logoutButt = document.getElementById('logout')
const deleteAccButt = document.getElementById('delete-user')

// add todos on frontend
function addTodoToDom(wholeTodo){
    const li = document.createElement('li')
    const text = document.createElement('span')
    text.textContent = wholeTodo.description

    if(wholeTodo.completed){text.classList.add('done')}
    
    text.addEventListener('click', async()=>{

        const newState = !text.classList.contains('done')

        try {
             const response = await axios.patch(`http://localhost:3000/todos/${wholeTodo.id}`, {completed: newState})
             text.classList.toggle('done', response.data.completed)          // element.classList.toggle(className, force) if completed is true add the class

        } catch (error) {
            console.error(error)
            alert('Something went wrong')
        }
        
    })

    const delbutton = document.createElement('button')
    delbutton.innerText = 'x'
    li.append(text,delbutton)

    delbutton.addEventListener('click', async () => {

        try {
             const response = await axios.delete(`http://localhost:3000/todos/${wholeTodo.id}`)
             if(response.status === 200){
                 li.remove()
                 alert(response.data.message)
             }
            
        } 
        catch (error) {
            alert('Could not delete the todo')
        }  
    })

    todoItemsContainer.appendChild(li)

}

// display all existing user todos
async function getAllUserTodos(){
    try {
        const response = await axios.get('http://localhost:3000/me')
        response.data.forEach(todo => addTodoToDom(todo))
    } catch (error) {
         console.error(error)
        alert('Couldnt fetch todos')
    }
}

// add todos to frontend
addBttn.addEventListener('click', async () => {
    const value = inputVal.value

     try {
         const response = await axios.post('http://localhost:3000/todos', {value})
    
         const todo = response.data.todo
    
         addTodoToDom(todo)

         inputVal.value = ''
    } 
    catch (error) {
         console.error(error)
         alert('Could not create that')
    }
})

//  to show the result of the searched todo
searchBttn.addEventListener('click', async() => {
    const q = searchInput.value.trim()

    try {
        const response = await axios.get('http://localhost:3000/todos/search', {params: {q}})     // params: val builds the query string

        todoItemsContainer.innerHTML = ''
        response.data.forEach(todo => addTodoToDom(todo))               // goes over array of objects and send 1 object at a time to addtodom
        
    } catch (error) {
        console.error(error)
        alert('Search Failed')
    }
    

})

// to delete all the todos
delAll.addEventListener('click', async() => {

    try {
         const response = await axios.delete('http://localhost:3000/todos')

        const items = document.querySelectorAll('li')
        for(let i of items){
        i.remove()
    }
    todoItemsContainer.innerText = response.data.message
    setTimeout(() => {
        todoItemsContainer.innerText = ''
    }, 1000)

    } 
    catch (error) {
        console.error(error)
        alert('Could not delete all todos')
    }
})

// to log a user out and return to signin-signup-pages
logoutButt.addEventListener('click', async() => {
    try {
        const response = await axios.post('http://localhost:3000/logout')
        if(response.status === 200){
            alert(response.data.message)
            window.location.href = '/index.html'

        }
    } catch (error) {
        return
    }
})

// to delete a user from database
deleteAccButt.addEventListener('click', async() => {
    try {
        const response = await axios.delete('http://localhost:3000/deleteacc')
        if(response.status === 200){
            alert(response.data.message)
            window.location.href = '/index.html'
        }
    } catch (error) {
        console.log(error)
    }
})

getAllUserTodos()