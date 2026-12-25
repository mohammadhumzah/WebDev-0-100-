import { rateLimit } from "express-rate-limit"

let userRequests = {}

setInterval( () => {
    userRequests = {}
}, 1000)


async function rateLimitChecker(req,res,next){

    try {
       const id = req.user.userId

        if(userRequests[id]){
            userRequests[id] += 1

            if(userRequests[id] > 5){
            return res.status(429).send('too many requests')   
            }
    }       
        else{
            userRequests[id] = 1
        }
        next()

    } catch (error) {
        console.log(error.message)
        res.status(500).json('Rate limiter failure')
    }
}


const authLimitChecker = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     limit: 10                 // per IP signup and signin share this, then 429
})



export{rateLimitChecker, authLimitChecker}



