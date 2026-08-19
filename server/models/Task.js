import mongoose from "mongoose";
const schema=new mongoose.Schema({
 title:{type:String,required:true},
 description:String,
 project:{type:mongoose.Schema.Types.ObjectId,ref:"Project",required:true},
 assignee:String,
 priority:{type:String,enum:["Low","Medium","High"],default:"Medium"},
 status:{type:String,enum:["Todo","In Progress","Done"],default:"Todo"},
 deadline:Date
},{timestamps:true});
export default mongoose.model("Task",schema);
