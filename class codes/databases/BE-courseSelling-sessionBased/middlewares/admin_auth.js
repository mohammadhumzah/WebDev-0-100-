import Admin from "../models/admin_model.js"

async function adminAuth(req,res,next){
    const sessionToken = req.cookies.token
    if(!sessionToken){
        return res.status(403).json({error: 'Unauthorized'})
    }

    try {
        const user = await Admin.findOne({sessionToken:sessionToken})
        req.admin = {adminId: user._id}                                   // expected to have _id of admin as req.admin = {adminId:'6b2bf7e11aa5cf56'}
        console.log('req.admin has:',req.admin)
        next()
    } catch (error) {
        console.log(error.message)
        res.status(400).json({error:'Token doesnt match'})
    }
}

export {adminAuth}