import express from "express";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import {protect} from "../middleware/auth.js";

const router=express.Router();

router.get("/",protect,async(req,res)=>{
 try{
  const projects=await Project.find({owner:req.user.id}).sort({createdAt:-1});
  const withStats=await Promise.all(projects.map(async p=>{
   const tasks=await Task.find({project:p._id});
   const done=tasks.filter(t=>t.status==="Done").length;
   return {...p.toObject(),taskCount:tasks.length,doneCount:done,progress:tasks.length?Math.round(done/tasks.length*100):0};
  }));
  res.json(withStats);
 }catch(e){res.status(500).json({message:e.message});}
});

router.post("/",protect,async(req,res)=>{
 try{
  const {name,description,color,members}=req.body;
  const p=await Project.create({name,description,color,owner:req.user.id,members:members||[]});
  res.status(201).json({...p.toObject(),taskCount:0,doneCount:0,progress:0});
 }catch(e){res.status(400).json({message:e.message});}
});

router.delete("/:id",protect,async(req,res)=>{
 try{
  const p=await Project.findOneAndDelete({_id:req.params.id,owner:req.user.id});
  if(!p)return res.status(404).json({message:"Project not found"});
  await Task.deleteMany({project:p._id});
  res.json({message:"Project deleted"});
 }catch(e){res.status(400).json({message:"Invalid project"});}
});
export default router;
