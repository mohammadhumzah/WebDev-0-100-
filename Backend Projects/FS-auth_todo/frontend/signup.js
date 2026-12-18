const signupEmail = document.getElementById('signup')
const signupPass = document.getElementById('sup')
const signupButt = document.getElementById('signup-butt')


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