import User from '../models/user_model.js'

async function userAuth(req,res,next){
    const sessionToken = req.cookies.token
    if(!sessionToken){
        return res.status(403).json({error: 'Unauthorized'})
    }

    try {
        const user = await User.findOne({sessionToken:sessionToken})
        req.user = {userId: user._id }                            // expected to have _id of user as req.user = {userId:'6b2bf7e11aa5cf56'}
        console.log(req.user)
        next()
    } catch (error) {
        console.log(error.message)
        res.status(400).json({error:'Token doesnt match'})
    }
}

export {userAuth}