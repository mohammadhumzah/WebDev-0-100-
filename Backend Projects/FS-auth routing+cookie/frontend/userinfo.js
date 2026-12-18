const userInfoList = document.getElementById('userinfo')
const logoutButt = document.getElementById('logout-butt')

async function getUserInformation() {

    try {
        const response = await axios.get('http://localhost:3000/me')

        const liUsername = document.createElement('li')
        liUsername.innerText = response.data.username

        const liPass = document.createElement('li')
        liPass.innerText = response.data.password

        userInfoList.append(liUsername, liPass)
    } catch (error) {
        console.error(error)
        window.location.href = '/index.html'
    }
}

logoutButt.addEventListener('click', async function () {
    try {
         const response = await axios.post('http://localhost:3000/logout')
         if(response.status === 200){
            window.location.href = '/index.html'
         }
    } catch (error) {
        alert(error.response.message || 'Could not logout')
    }
})

getUserInformation()



