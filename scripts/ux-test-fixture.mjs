// Local-only, in-memory QA service. Does not send email or connect to any database.
import {createServer} from "node:http";
import {templates} from "./customer-catalog-fixture.mjs";
const userId="11111111-1111-4111-8111-111111111111";
const user={id:userId,aud:"authenticated",role:"authenticated",email:"fictional@example.test",email_confirmed_at:"2026-12-09T00:00:00Z",app_metadata:{provider:"email",providers:["email"]},user_metadata:{},created_at:"2026-12-09T00:00:00Z"};
const token=[{alg:"HS256",typ:"JWT"},{sub:userId,role:"authenticated",aud:"authenticated",email:user.email,exp:4102444800,iat:1796774400}].map(x=>Buffer.from(JSON.stringify(x)).toString("base64url")).join(".")+".fixture-signature";
let profileComplete=true,noFreeBirthday=false,publishCalls=0,saveCalls=0,failPublish=false,otpFail=false;
let invitation=null;
let catalogMode="active";
let favorites=[];
const slug="a".repeat(32);
const rows=()=>templates.map((t,i)=>({id:t.id,name:t.name,tier:noFreeBirthday&&t.event==="birthday"?"Premium":t.tier,priceMinor:0,salePriceMinor:null,isActive:true,isFeatured:i<8,sortOrder:templates.length-i}));
createServer(async(req,res)=>{
 const path=new URL(req.url,"http://127.0.0.1:54329").pathname;
 res.setHeader("Content-Type","application/json");
 res.setHeader("Access-Control-Allow-Origin","http://127.0.0.1:3000");
 res.setHeader("Access-Control-Allow-Methods","GET, POST, PATCH, DELETE, OPTIONS");
 res.setHeader("Access-Control-Allow-Headers","authorization, apikey, content-type, x-client-info, x-supabase-api-version, accept-profile, prefer");
 if(req.method==="OPTIONS"){res.writeHead(204).end();return;}
 let body={};for await(const chunk of req)body.raw=(body.raw||"")+chunk;
 try{body=JSON.parse(body.raw||"{}");}catch{}
 const send=(value,status=200)=>{res.statusCode=status;res.end(JSON.stringify(value));};
 if(path==="/test/state"&&req.method==="POST"){
  if("catalogMode" in body)catalogMode=body.catalogMode;
  if("profileComplete" in body)profileComplete=body.profileComplete;
  if("noFreeBirthday" in body)noFreeBirthday=body.noFreeBirthday;
  if("failPublish" in body)failPublish=body.failPublish;
  if("otpFail" in body)otpFail=body.otpFail;
  if(body.reset){invitation=null;publishCalls=0;saveCalls=0;favorites=[];}
  return send({ok:true});
 }
 if(path==="/test/state")return send({publishCalls,saveCalls,profileComplete,invitation});
 if(path==="/rest/v1/templates"){
  if(catalogMode==="outage")return send({message:"Fictional catalog unavailable"},500);
  if(catalogMode==="empty")return send([]);
  if(catalogMode==="inactive")return send(rows().filter(t=>t.id!=="blush-rose-engagement"));
  return send(rows());
 }
 if(path==="/rest/v1/eventCategories")return send([...new Map(templates.map((t,i)=>[t.event,{id:t.event,name:t.eventLabel,description:"Fictional test occasion",sortOrder:i}])).values()]);
 if(path==="/auth/v1/otp")return otpFail?send({msg:"Test network failure"},503):send({});
 if(path==="/auth/v1/verify"){
  if(body.token!=="123456")return send({msg:"Invalid or expired code"},403);
  return send({access_token:token,token_type:"bearer",expires_in:3600,expires_at:4102444800,refresh_token:"fictional-refresh",user});
 }
 if(path==="/auth/v1/user")return send(user);
 if(path==="/rest/v1/profiles"){
  if(req.method==="PATCH")profileComplete=true;
  return send({id:userId,onboardingCompletedAt:profileComplete?"2026-12-09T00:00:00Z":null});
 }
 if(path==="/rest/v1/templateFavorites"){
  if(req.method==="POST"){favorites.push({templateId:body.templateId});return send(null,201);}
  if(req.method==="DELETE"){favorites=[];return send(null);}
  return send(favorites);
 }
 if(path==="/rest/v1/invitations"){
  if(req.method==="GET")return send(invitation?[invitation]:[]);
  if(req.method==="PATCH"&&!invitation)return send(null);
  if(req.method==="POST"||req.method==="PATCH"){
   saveCalls++;
   invitation={...invitation,id:body.id||invitation?.id,userId,...body,updatedAt:new Date().toISOString(),status:invitation?.status||"draft",invitationLinks:invitation?.invitationLinks||[]};
   return send(invitation);
  }
 }
 if(path==="/rest/v1/rpc/publishInvitation"){
  publishCalls++;
  if(failPublish||!invitation)return send({message:"Fixture publish failure"},400);
  invitation.status="published";invitation.invitationLinks=[{slug,isActive:true}];return send(slug);
 }
 if(path==="/rest/v1/rpc/unpublishInvitation"){
  if(invitation){invitation.status="draft";invitation.invitationLinks=[];}return send(true);
 }
 if(path==="/rest/v1/rpc/resolveInvitation")return send(invitation?.status==="published"?invitation.content:null);
 if(path==="/health")return send({ok:true});
 send({message:"Unsupported fixture request"},401);
}).listen(54329,"127.0.0.1",()=>console.log("Isolated UX fixture ready"));
