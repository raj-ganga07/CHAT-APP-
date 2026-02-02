const mongoose=require("mongoose")
const messageSchema=new mongoose.Schema({
    sender:{ type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    receiver:{ type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    text:{ type:String,required:true},
    read:{type:Boolean,default:false},
},{ timestamps:true})
const Messages=mongoose.model('Messages',messageSchema)
module.exports=Messages