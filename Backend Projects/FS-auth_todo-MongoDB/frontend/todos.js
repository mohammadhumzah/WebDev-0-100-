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
             const response = await axios.patch(`http://localhost:3000/todos/${wholeTodo._id}`, {completed: newState})
             text.classList.toggle('done', response.data.updatedTodo.completed)          // element.classList.toggle(className, force) if completed is true add the class
             alert(response.data.updatedTodo.completed)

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
             const response = await axios.delete(`http://localhost:3000/todos/${wholeTodo._id}`)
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

// add todos to frontend
addBttn.addEventListener('click', async () => {
    const value = inputVal.value

     try {
         const response = await axios.post('http://localhost:3000/todos', {description:value})
    
         const todo = response.data
    
         addTodoToDom(todo)

         inputVal.value = ''
    } 
    catch (error) {
         console.error(error)
         alert('Could not create that')
    }
})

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

//  to delete all the todos
delAll.addEventListener('click', async() => {

    try {
         const response = await axios.delete('http://localhost:3000/todos')

        if(response.status === 200){
         const items = document.querySelectorAll('li')
         for(let i of items){
            i.remove()}
            todoItemsContainer.innerText = response.data.message
            setTimeout(() => {
            todoItemsContainer.innerText = ''
        }, 1000)
        }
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
        const response = await axios.delete('http://localhost:3000/termination')
        if(response.status === 200){
            alert(response.data.message)
            window.location.href = '/index.html'
        }
    } catch (error) {
        console.log(error.message)
        alert('Please try again')
    }
})




getAllUserTodos()
