import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/projects.js";
import taskRoutes from "./routes/tasks.js";

dotenv.config();
const app=express();
app.use(cors({origin:process.env.CLIENT_URL||"http://localhost:5173"}));
app.use(express.json());

app.get("/api/health",(req,res)=>res.json({ok:true,message:"TaskFlow API is running"}));
app.use("/api/auth",authRoutes);
app.use("/api/projects",projectRoutes);
app.use("/api/tasks",taskRoutes);

const PORT=process.env.PORT||5000;
mongoose.connect(process.env.MONGODB_URI)
 .then(()=>app.listen(PORT,()=>console.log(`TaskFlow API: http://localhost:${PORT}`)))
 .catch(err=>{
   console.error("MongoDB connection failed:",err.message);
   app.listen(PORT,()=>console.log(`API running without DB on http://localhost:${PORT}`));
 });
