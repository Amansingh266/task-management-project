import mongoose from "mongoose";
const schema=new mongoose.Schema({
 name:{type:String,required:true},
 description:String,
 color:{type:String,default:"#635bff"},
 owner:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 members:[{type:String}],
 status:{type:String,default:"Active"}
},{timestamps:true});
export default mongoose.model("Project",schema);
