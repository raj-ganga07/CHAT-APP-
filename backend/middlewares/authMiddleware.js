const jwt=require('jsonwebtoken')
const {JWT_SECRET}=require('../../config')
function authMiddleware(req,res,next){
    const token=req.cookies?.token
    if(!token) return res.redirect('/login.html')
    try{
       const decoded=jwt.verify(token,JWT_SECRET)
       req.userId=decoded.id;
       next()
} catch{
    return res.redirect('/login.html')
}
}
module.exports=authMiddleware