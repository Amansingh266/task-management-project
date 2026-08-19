import React,{useEffect,useMemo,useState} from "react";
import {createRoot} from "react-dom/client";
import {LayoutDashboard,FolderKanban,CheckSquare,Plus,Search,CalendarDays,Users,Trash2,LogOut,ChevronRight,Clock3,CheckCircle2,AlertCircle,X,Menu,BarChart3} from "lucide-react";
import "./styles.css";

const API=import.meta.env.VITE_API_URL||"http://localhost:5000/api";
const demoProjects=[
 {id:"p1",name:"Website Redesign",description:"Refresh the company website and improve the customer journey.",color:"#635bff",taskCount:8,doneCount:5,progress:63,status:"Active"},
 {id:"p2",name:"Mobile App Launch",description:"Prepare the new mobile experience for release.",color:"#12a594",taskCount:6,doneCount:3,progress:50,status:"Active"},
 {id:"p3",name:"Marketing Campaign",description:"Coordinate launch content, social media and email campaigns.",color:"#f59e0b",taskCount:5,doneCount:4,progress:80,status:"Active"}
];
const demoTasks=[
 {id:"t1",title:"Create homepage wireframes",project:{id:"p1",name:"Website Redesign",color:"#635bff"},assignee:"Aman",priority:"High",status:"Done",deadline:"2026-08-20"},
 {id:"t2",title:"Build responsive navbar",project:{id:"p1",name:"Website Redesign",color:"#635bff"},assignee:"Riya",priority:"Medium",status:"In Progress",deadline:"2026-08-23"},
 {id:"t3",title:"Connect authentication API",project:{id:"p2",name:"Mobile App Launch",color:"#12a594"},assignee:"Rahul",priority:"High",status:"In Progress",deadline:"2026-08-25"},
 {id:"t4",title:"Write launch email",project:{id:"p3",name:"Marketing Campaign",color:"#f59e0b"},assignee:"Aman",priority:"Low",status:"Todo",deadline:"2026-08-28"},
 {id:"t5",title:"QA final build",project:{id:"p2",name:"Mobile App Launch",color:"#12a594"},assignee:"Neha",priority:"High",status:"Todo",deadline:"2026-08-30"}
];

function App(){
 const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem("taskUser")||"null"));
 const [projects,setProjects]=useState(()=>JSON.parse(localStorage.getItem("demoProjects")||"null")||demoProjects);
 const [tasks,setTasks]=useState(()=>JSON.parse(localStorage.getItem("demoTasks")||"null")||demoTasks);
 const [active,setActive]=useState("dashboard"),[showProject,setShowProject]=useState(false),[showTask,setShowTask]=useState(false),[auth,setAuth]=useState(null),[selected,setSelected]=useState(null),[search,setSearch]=useState(""),[toast,setToast]=useState("");
 const [filter,setFilter]=useState("All");

 useEffect(()=>{localStorage.setItem("demoProjects",JSON.stringify(projects));localStorage.setItem("demoTasks",JSON.stringify(tasks))},[projects,tasks]);
 useEffect(()=>{if(user)loadServer()},[user]);

 async function loadServer(){
  const token=localStorage.getItem("taskToken");if(!token)return;
  try{
   const h={Authorization:`Bearer ${token}`};
   const [p,t]=await Promise.all([fetch(API+"/projects",{headers:h}),fetch(API+"/tasks",{headers:h})]);
   if(p.ok){const x=await p.json();setProjects(x)}
   if(t.ok){const x=await t.json();setTasks(x.map(t=>({...t,id:t._id,project:{id:t.project?._id,name:t.project?.name,color:t.project?.color}})))}
  }catch{}
 }
 function notify(m){setToast(m);setTimeout(()=>setToast(""),2200)}
 function loginLocal(data){
   const saved=JSON.parse(localStorage.getItem("taskLocalUser")||"null");
   if(saved&&saved.email===data.email&&saved.password===data.password){const u={name:saved.name,email:saved.email};setUser(u);localStorage.setItem("taskUser",JSON.stringify(u));setAuth(null);notify("Welcome back!");}
   else notify("Invalid email or password.");
 }
 async function authSubmit(data){
  const endpoint=auth.mode==="login"?"/auth/login":"/auth/register";
  try{
   const r=await fetch(API+endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
   const o=await r.json();if(!r.ok)throw new Error(o.message);
   localStorage.setItem("taskToken",o.token);localStorage.setItem("taskUser",JSON.stringify(o.user));setUser(o.user);setAuth(null);notify("You're signed in!");
  }catch{
   if(auth.mode==="register"){localStorage.setItem("taskLocalUser",JSON.stringify(data));const u={name:data.name,email:data.email};localStorage.setItem("taskUser",JSON.stringify(u));setUser(u);setAuth(null);notify("Demo account created");}
   else loginLocal(data);
  }
 }
 async function createProject(data){
  const p={id:"p"+Date.now(),...data,taskCount:0,doneCount:0,progress:0,status:"Active"};
  setProjects(x=>[p,...x]);setShowProject(false);notify("Project created");
  const token=localStorage.getItem("taskToken");
  if(token)try{const r=await fetch(API+"/projects",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify(data)});if(r.ok){const o=await r.json();setProjects(x=>x.map(v=>v.id===p.id?{...o,id:o._id}:v))}}catch{}
 }
 async function createTask(data){
  const t={id:"t"+Date.now(),...data,project:projects.find(p=>p.id===data.projectId)||projects[0]};
  setTasks(x=>[t,...x]);setShowTask(false);notify("Task added");
  const token=localStorage.getItem("taskToken");
  if(token)try{await fetch(API+"/tasks",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({title:data.title,description:data.description,project:data.projectId,assignee:data.assignee,priority:data.priority,deadline:data.deadline})})}catch{}
 }
 async function updateStatus(id,status){
  setTasks(x=>x.map(t=>t.id===id?{...t,status}:t));
  const token=localStorage.getItem("taskToken");if(token)try{await fetch(API+"/tasks/"+id,{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({status})})}catch{}
 }
 function deleteProject(id){setProjects(x=>x.filter(p=>p.id!==id));setTasks(x=>x.filter(t=>t.project?.id!==id));notify("Project deleted")}
 function logout(){localStorage.removeItem("taskToken");localStorage.removeItem("taskUser");setUser(null);notify("Logged out")}
 const visibleTasks=tasks.filter(t=>(filter==="All"||t.status===filter)&&`${t.title} ${t.project?.name} ${t.assignee}`.toLowerCase().includes(search.toLowerCase()));
 const stats={total:tasks.length,done:tasks.filter(t=>t.status==="Done").length,progress:tasks.filter(t=>t.status==="In Progress").length,overdue:tasks.filter(t=>t.deadline&&new Date(t.deadline)<new Date()&&t.status!=="Done").length};
 const pageTitle=active==="dashboard"?"Overview":active==="projects"?"Projects":"All Tasks";

 return <div className="app">
  <aside className="sidebar">
   <div className="brand"><span>Task</span>Flow<i>.</i></div>
   <div className="sideLabel">WORKSPACE</div>
   <button className={active==="dashboard"?"side active":"side"} onClick={()=>setActive("dashboard")}><LayoutDashboard/> Overview</button>
   <button className={active==="projects"?"side active":"side"} onClick={()=>setActive("projects")}><FolderKanban/> Projects</button>
   <button className={active==="tasks"?"side active":"side"} onClick={()=>setActive("tasks")}><CheckSquare/> Tasks</button>
   <div className="sideLabel">QUICK ACTIONS</div>
   <button className="side" onClick={()=>setShowProject(true)}><Plus/> New project</button>
   <button className="side" onClick={()=>setShowTask(true)}><Plus/> New task</button>
   <div className="sideBottom">{user?<><div className="profile"><div className="avatar">{user.name.charAt(0)}</div><div><b>{user.name}</b><small>{user.email}</small></div></div><button className="side logout" onClick={logout}><LogOut/> Logout</button></>:<button className="side loginSide" onClick={()=>setAuth({mode:"login"})}>Sign in</button>}</div>
  </aside>

  <main className="content">
   <header className="topbar"><div className="mobileBrand"><span>Task</span>Flow<i>.</i></div><div className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects, tasks..."/></div><div className="topActions">{user?<><button className="circle">🔔</button><div className="miniUser"><span className="avatar">{user.name.charAt(0)}</span>{user.name}</div></>:<button className="signin" onClick={()=>setAuth({mode:"login"})}>Sign in</button>}</div></header>

   <div className="pageHead"><div><span className="kicker">PROJECT WORKSPACE</span><h1>{pageTitle}</h1><p>Plan work, stay on schedule, and keep your team moving.</p></div><div className="headBtns"><button className="outline" onClick={()=>setShowTask(true)}><Plus size={17}/> New task</button><button className="primary" onClick={()=>setShowProject(true)}><Plus size={17}/> New project</button></div></div>

   {active==="dashboard"&&<Dashboard projects={projects} tasks={visibleTasks} stats={stats} setActive={setActive} setSelected={setSelected} setShowTask={setShowTask} updateStatus={updateStatus}/>}
   {active==="projects"&&<Projects projects={projects} tasks={tasks} setSelected={setSelected} setShowTask={setShowTask} deleteProject={deleteProject}/>}
   {active==="tasks"&&<Tasks tasks={visibleTasks} filter={filter} setFilter={setFilter} updateStatus={updateStatus}/>}
  </main>

  {selected&&<ProjectModal project={selected} tasks={tasks} close={()=>setSelected(null)} updateStatus={updateStatus}/>}
  {showProject&&<ProjectForm close={()=>setShowProject(false)} submit={createProject}/>}
  {showTask&&<TaskForm projects={projects} close={()=>setShowTask(false)} submit={createTask}/>}
  {auth&&<AuthModal mode={auth.mode} close={()=>setAuth(null)} submit={authSubmit}/>}
  {toast&&<div className="toast">✓ {toast}</div>}
 </div>
}

function Dashboard({projects,tasks,stats,setActive,setSelected,setShowTask,updateStatus}){
 return <div>
  <div className="stats"><Stat icon={<CheckSquare/>} label="Total tasks" value={stats.total}/><Stat icon={<Clock3/>} label="In progress" value={stats.progress}/><Stat icon={<CheckCircle2/>} label="Completed" value={stats.done}/><Stat icon={<AlertCircle/>} label="Overdue" value={stats.overdue}/></div>
  <div className="dashGrid"><section className="panel"><div className="panelHead"><div><h2>My Projects</h2><p>Progress across active projects</p></div><button className="textBtn" onClick={()=>setActive("projects")}>View all <ChevronRight size={15}/></button></div><div className="projectRows">{projects.slice(0,4).map(p=><button className="projectRow" key={p.id} onClick={()=>setSelected(p)}><span className="projectDot" style={{background:p.color}}></span><div className="rowMain"><b>{p.name}</b><small>{p.taskCount} tasks</small><div className="bar"><i style={{width:p.progress+"%",background:p.color}}></i></div></div><strong>{p.progress}%</strong></button>)}</div></section>
  <section className="panel"><div className="panelHead"><div><h2>Upcoming Tasks</h2><p>What needs attention next</p></div></div><div>{tasks.filter(t=>t.status!=="Done").slice(0,5).map(t=><div className="taskMini" key={t.id}><span className={"statusDot "+t.status.replace(" ","").toLowerCase()}></span><div><b>{t.title}</b><small>{t.project?.name} • {t.deadline||"No deadline"}</small></div><span className={"priority "+t.priority.toLowerCase()}>{t.priority}</span></div>)}</div></section></div>
  <section className="panel recent"><div className="panelHead"><div><h2>Recent Tasks</h2><p>Update progress directly from here</p></div><button className="textBtn" onClick={()=>setShowTask(true)}>+ Add task</button></div><TaskTable tasks={tasks.slice(0,6)} updateStatus={updateStatus}/></section>
 </div>
}
function Stat({icon,label,value}){return <div className="stat"><div className="statIcon">{icon}</div><div><span>{label}</span><b>{value}</b></div></div>}
function Projects({projects,tasks,setSelected,setShowTask,deleteProject}){return <div className="cards">{projects.map(p=><div className="projectCard" key={p.id}><div className="cardTop" style={{background:p.color}}><span>{p.name.slice(0,1)}</span><button onClick={()=>deleteProject(p.id)}><Trash2 size={15}/></button></div><div className="cardBody"><div className="cardTitle"><h3>{p.name}</h3><span>Active</span></div><p>{p.description}</p><div className="members"><div>AK</div><div>RS</div><div>+{Math.max(0,(p.members?.length||2)-2)}</div></div><div className="progressLabel"><span>{p.doneCount}/{p.taskCount} completed</span><b>{p.progress}%</b></div><div className="bar big"><i style={{width:p.progress+"%",background:p.color}}></i></div><button className="viewProject" onClick={()=>setSelected(p)}>Open project <ChevronRight size={15}/></button></div></div>)}</div>}
function Tasks({tasks,filter,setFilter,updateStatus}){return <section className="panel taskPanel"><div className="taskFilters">{["All","Todo","In Progress","Done"].map(x=><button key={x} className={filter===x?"sel":""} onClick={()=>setFilter(x)}>{x}</button>)}</div><TaskTable tasks={tasks} updateStatus={updateStatus}/></section>}
function TaskTable({tasks,updateStatus}){return <div className="table">{tasks.map(t=><div className="taskRow" key={t.id}><div className="taskCheck" onClick={()=>updateStatus(t.id,t.status==="Done"?"Todo":"Done")}>{t.status==="Done"?"✓":""}</div><div className="taskTitle"><b>{t.title}</b><small>{t.project?.name}</small></div><span className={"priority "+t.priority.toLowerCase()}>{t.priority}</span><span className="assignee">{t.assignee||"Unassigned"}</span><span className="deadline"><CalendarDays size={14}/>{t.deadline||"—"}</span><select value={t.status} onChange={e=>updateStatus(t.id,e.target.value)}><option>Todo</option><option>In Progress</option><option>Done</option></select></div>)}</div>}
function ProjectModal({project,tasks,close,updateStatus}){const list=tasks.filter(t=>t.project?.id===project.id);return <div className="modalBg"><div className="projectModal"><button className="close" onClick={close}><X/></button><div className="modalBanner" style={{background:project.color}}><span>{project.name.slice(0,1)}</span></div><span className="kicker">PROJECT</span><h2>{project.name}</h2><p>{project.description}</p><div className="modalStats"><b>{project.progress}%<small>Progress</small></b><b>{project.taskCount}<small>Tasks</small></b><b>{project.doneCount}<small>Done</small></b></div><h3>Project tasks</h3><TaskTable tasks={list} updateStatus={updateStatus}/></div></div>}
function ProjectForm({close,submit}){const [f,setF]=useState({name:"",description:"",color:"#635bff",members:""});return <div className="modalBg"><div className="formModal"><button className="close" onClick={close}><X/></button><h2>Create project</h2><p>Give your team a clear place to work.</p><form onSubmit={e=>{e.preventDefault();submit({...f,members:f.members.split(",").map(x=>x.trim()).filter(Boolean)})}}><label>Project name<input required value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="Website Redesign"/></label><label>Description<textarea value={f.description} onChange={e=>setF({...f,description:e.target.value})} placeholder="What are you building?"/></label><label>Team members<input value={f.members} onChange={e=>setF({...f,members:e.target.value})} placeholder="Aman, Riya, Rahul"/></label><label>Project color<input type="color" value={f.color} onChange={e=>setF({...f,color:e.target.value})}/></label><button className="primary full">Create Project</button></form></div></div>}
function TaskForm({projects,close,submit}){const [f,setF]=useState({title:"",description:"",projectId:projects[0]?.id||"",assignee:"",priority:"Medium",deadline:""});return <div className="modalBg"><div className="formModal"><button className="close" onClick={close}><X/></button><h2>Create task</h2><p>Add a task, assign it and set a deadline.</p><form onSubmit={e=>{e.preventDefault();submit(f)}}><label>Task title<input required value={f.title} onChange={e=>setF({...f,title:e.target.value})} placeholder="Design landing page"/></label><label>Project<select value={f.projectId} onChange={e=>setF({...f,projectId:e.target.value})}>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Assignee<input value={f.assignee} onChange={e=>setF({...f,assignee:e.target.value})} placeholder="Team member"/></label><div className="two"><label>Priority<select value={f.priority} onChange={e=>setF({...f,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Deadline<input type="date" value={f.deadline} onChange={e=>setF({...f,deadline:e.target.value})}/></label></div><label>Description<textarea value={f.description} onChange={e=>setF({...f,description:e.target.value})} placeholder="Task details..."/></label><button className="primary full">Create Task</button></form></div></div>}
function AuthModal({mode,close,submit}){return <div className="modalBg"><div className="formModal auth"><button className="close" onClick={close}><X/></button><div className="authIcon">TF</div><h2>{mode==="login"?"Welcome back":"Join TaskFlow"}</h2><p>{mode==="login"?"Sign in to your workspace.":"Create your project workspace account."}</p><form onSubmit={e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.currentTarget)))}}>{mode==="register"&&<label>Name<input name="name" required placeholder="Your name"/></label>}<label>Email<input name="email" type="email" required placeholder="you@example.com"/></label><label>Password<input name="password" type="password" minLength="6" required placeholder="Minimum 6 characters"/></label><button className="primary full">{mode==="login"?"Sign in":"Create account"}</button></form></div></div>}

createRoot(document.getElementById("root")).render(<App/>);
