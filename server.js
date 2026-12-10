import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
app.disable("x-powered-by");
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'","'unsafe-inline'"],styleSrc:["'self'","'unsafe-inline'"],imgSrc:["'self'","data:","https:"],fontSrc:["'self'","data:","https:"],connectSrc:["'self'"],objectSrc:["'none'"]}}}));
app.use(express.json({limit:"30kb"}));
const limiter = rateLimit({windowMs:15*60*1000,limit:5,standardHeaders:"draft-7",legacyHeaders:false});
const clean = (v,n=4000)=>String(v??"").trim().slice(0,n);
const esc = s=>clean(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const emailOk = s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
async function send(to,subject,html,reply_to){
 const {RESEND_API_KEY,EMAIL_FROM}=process.env;
 if(!RESEND_API_KEY||!EMAIL_FROM) throw new Error("Email service is not configured.");
 const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+RESEND_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({from:EMAIL_FROM,to:[to],subject,html,reply_to})});
 if(!r.ok) throw new Error("Email provider rejected the message.");
 return r.json();
}
app.get("/api/health",(_req,res)=>res.json({ok:true,service:"Abdirashid Portfolio API"}));
app.post("/api/requests",limiter,async(req,res)=>{
 try{
  const b=req.body||{};
  const name=clean(b.name,120),email=clean(b.email,254).toLowerCase(),topic=clean(b.topic,160),details=clean(b.details,4000);
  if(!name||!emailOk(email)||!topic||!details) return res.status(400).json({error:"Please complete your name, valid email, service and project description."});
  if(clean(b.website,200)) return res.json({ok:true});
  const owner=process.env.OWNER_EMAIL;
  if(!owner||!emailOk(owner)) return res.status(503).json({error:"The request inbox is not configured yet."});
  const fields=[["Name",name],["Email",email],["Phone",clean(b.phone,80)],["Country",clean(b.country,100)],["Service",topic],["Budget",clean(b.budget,80)],["Timeline",clean(b.timeline,80)],["Reference",clean(b.reference,500)],["Details",details]];
  const body=fields.map(([k,v])=>"<p><b>"+esc(k)+":</b> "+esc(v).replace(/\n/g,"<br>")+"</p>").join("");
  await send(owner,"New portfolio enquiry — "+topic,"<div style='font:15px/1.6 Arial;color:#102018'><h2>New portfolio request</h2>"+body+"</div>",email);
  let confirmationSent=true;
  try{await send(email,"We received your request — Abdirashid","<div style='font:15px/1.6 Arial;color:#102018'><h2>Thank you, "+esc(name)+"</h2><p>Your request about <b>"+esc(topic)+"</b> has been received. Abdirashid will review it and reply by email.</p></div>");}
  catch(e){confirmationSent=false;console.error("Confirmation email failed:",e.message);}
  res.status(201).json({ok:true,confirmationSent});
 }catch(e){console.error(e);res.status(500).json({error:"Your request could not be sent right now. Please try again later."});}
});
app.use(express.static(path.join(__dirname,"."),{extensions:["html"]}));
app.get("*",(_req,res)=>res.sendFile(path.join(__dirname,"index.html")));
app.listen(PORT,()=>console.log("Abdirashid portfolio running on "+PORT));
