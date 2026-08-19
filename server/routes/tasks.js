import express from "express";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import {protect} from "../middleware/auth.js";

const router=express.Router();

router.get("/",protect,async(req,res)=>{
 try{
  const tasks=await Task.find().populate("project","name color").sort({deadline:1,createdAt:-1});
  const allowed=await Project.find({owner:req.user.id}).select("_id");
  const ids=new Set(allowed.map(p=>String(p._id)));
  res.json(tasks.filter(t=>ids.has(String(t.project?._id))));
 }catch(e){res.status(500).json({message:e.message});}
});

router.post("/",protect,async(req,res)=>{
 try{
  const {title,description,project,assignee,priority,deadline}=req.body;
  const p=await Project.findOne({_id:project,owner:req.user.id});
  if(!p)return res.status(404).json({message:"Project not found"});
  const task=await Task.create({title,description,project,assignee,priority,deadline});
  res.status(201).json(await task.populate("project","name color"));
 }catch(e){res.status(400).json({message:e.message});}
});

router.patch("/:id",protect,async(req,res)=>{
 try{
  const task=await Task.findById(req.params.id).populate("project");
  if(!task)return res.status(404).json({message:"Task not found"});
  const p=await Project.findOne({_id:task.project._id,owner:req.user.id});
  if(!p)return res.status(403).json({message:"Not allowed"});
  Object.assign(task,req.body);
  await task.save();
  res.json(await task.populate("project","name color"));
 }catch(e){res.status(400).json({message:e.message});}
});

router.delete("/:id",protect,async(req,res)=>{
 try{
  const task=await Task.findById(req.params.id).populate("project");
  if(!task)return res.status(404).json({message:"Task not found"});
  const p=await Project.findOne({_id:task.project._id,owner:req.user.id});
  if(!p)return res.status(403).json({message:"Not allowed"});
  await task.deleteOne();res.json({message:"Task deleted"});
 }catch(e){res.status(400).json({message:e.message});}
});
export default router;
