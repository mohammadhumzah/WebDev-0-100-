export const users = []

export function authMiddle(req,res,next){
    const sessionToken = req.cookies.Session_Token      // express-session: if (!req.session.userId) {
//                                                                 return res.status(401).json`                  ({error:"Unauthorized" });                                                                            
    if(!sessionToken){
        return res.status(401).json('unauthoried')
    }
    const user = users.find((u) => u.sessionToken === sessionToken)
    req.user = user
    next()
}
