const signupEmail = document.getElementById('signup')
const signupPass = document.getElementById('sup')
const signupButt = document.getElementById('signup-butt')

const loginEmail = document.getElementById('signin')
const loginPass = document.getElementById('sip')
const signinButt = document.getElementById('signin-butt')


signupButt.addEventListener('click', async function(){
    const username = signupEmail.value.trim()
    const password = signupPass.value.trim()
    // Send collected username and password to backend for signing up
    try {
        const response = await axios.post('http://localhost:3000/signup', {username, password})
        alert(response.data.message)
        signupEmail.value = ''
        signupPass.value = ''
        window.location.href = '/index.html'
    } 
    catch (error) {
        console.error(error)
        alert(error.response?.data?.error)
    }
})

signinButt.addEventListener('click', async function(){
    const username = loginEmail.value
    const password = loginPass.value

    try {
        const response = await axios.post('http://localhost:3000/signin', {username,password})
        console.log(response.data)
        if(response.status === 200){
           alert(response.data.message)
           window.location.href = '/todos.html'
        }
    } 
    catch (error) {
        console.error(error)
        alert(error.response?.data?.error || 'Could not signin')
    }
})