
const signupEmail = document.getElementById('signup')
const signupPass = document.getElementById('sup')

const loginEmail = document.getElementById('signin')
const loginPass = document.getElementById('sip')


const signupButt = document.getElementById('signup-butt')
const signinButt = document.getElementById('signin-butt')

async function refreshCase(){

    try {
        const response = await axios.get('http://localhost:3000/me')
        if(response.status === 200){
            window.location.href = '/userinfo.html'
        }
    } catch (error) {
        console.log(error.response.message)
    }
}
refreshCase()




signupButt.addEventListener('click', async function(){
    const username = signupEmail.value.trim()
    const password = signupPass.value.trim()
    // Send collected username and password to backend for signing up
    try {
        const response = await axios.post('http://localhost:3000/signup', {username, password})
        alert(response.data.message)
        signupEmail.value = ''
        signupPass.value = ''
    } 
    catch (error) {
        console.error(error)
        alert('Could not Signup')
    }
})

signinButt.addEventListener('click', async function () {
    const username = loginEmail.value.trim()
    const password = loginPass.value.trim()

    try {
        const response = await axios.post('http://localhost:3000/signin', { username, password })
        if (response.status === 200) {
            window.location.href = '/userinfo.html'
        }
    } catch (error) {
        console.error(error)
        alert(error.response?.data?.error || 'Could not Signin')
    }
})



