import  jwt  from 'jsonwebtoken'


//Middleware to validate the user
function auth(req,res,next){
    const token = req.cookies.token
    if(token){
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET)
            console.log('Payload has _id:', payload)
            req.user = payload
            next()
        } catch (error) {
            return res.status(401).json({error: 'Unauthorized'})
        }
    }
    else{
         return res.status(401).json({error: 'Unauthorized'})
    } 
}

export {auth}