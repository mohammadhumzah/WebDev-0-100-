const loginEmail = document.getElementById('signin')
const loginPass = document.getElementById('sip')
const signinButt = document.getElementById('signin-butt')



signinButt.addEventListener('click', async function(){
    const username = loginEmail.value
    const password = loginPass.value

    try {
        const response = await axios.post('http://localhost:3000/signin', {username,password})
        console.log(response.data)
        if(response.status === 200){
            window.location.href = '/todos.html'
        }
    } 
    catch (error) {
        console.error(error)
        alert(error.response?.data?.error || 'Could not signin')
    }
})
