//Middleware to validate the user
import jwt from 'jsonwebtoken'

function auth(req,res,next){
    const token = req.cookies.token
    console.log(token)
    if(token){
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET)
            console.log('Payload has _id:', payload)
            req.user = payload
            next()
        } catch (error) {
            console.log('JWT error:', error.message)
            return res.status(401).json({error: error.message})
        }
    }
    else{
        console.log('JWT error:', error.message)
         return res.status(401).json({error: error.message})
    } 
}

export {auth}