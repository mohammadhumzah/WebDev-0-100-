import  jwt  from 'jsonwebtoken'

async function userAuth(req,res,next){
    const token = req.cookies.token
    if(!token){
        return res.status(403).json({error: 'Unauthorized'})
    }

    try {
        const payload = await jwt.verify(token, process.env.JWT_USER_SECRET)
        req.user = payload                                      // expected to have _id of user as req.user = {userId:'6b2bf7e11aa5cf56'}
        console.log(req.user)
        next()
    } catch (error) {
        console.log(error.message)
        res.status(400).json({error:'Token doesnt match'})
    }
}

export {userAuth}