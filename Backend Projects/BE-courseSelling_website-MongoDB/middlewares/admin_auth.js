import  jwt  from 'jsonwebtoken'

async function adminAuth(req,res,next){
    const token = req.cookies.token
    if(!token){
        return res.status(403).json({error: 'Unauthorized'})
    }

    try {
        const payload = await jwt.verify(token, process.env.JWT_ADMIN_SECRET)
        req.admin = payload                                      // expected to have _id of admin as req.admin = {adminId:'6b2bf7e11aa5cf56'}
        console.log('req.admin has:',req.admin)
        next()
    } catch (error) {
        console.log(error.message)
        res.status(400).json({error:'Token doesnt match'})
    }
}

export {adminAuth}