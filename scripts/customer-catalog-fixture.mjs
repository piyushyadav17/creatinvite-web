// Isolated, read-only browser-test catalog; never connects to Supabase.
import {readFileSync,existsSync} from "node:fs";
import {createServer} from "node:http";
import assert from "node:assert/strict";

const data=readFileSync("src/lib/data.ts","utf8");
const collection=readFileSync("src/lib/template-collection.ts","utf8");
const extended=JSON.parse(collection.slice(collection.indexOf("=[")+1,collection.lastIndexOf("];")+1));
const legacy=[...data.slice(data.indexOf("export const TEMPLATES:"),data.indexOf("...COLLECTION_TEMPLATES")).matchAll(/id: "([^"]+)", name: "([^"]+)", event: "([^"]+)", eventLabel: "([^"]+)"[^\n]+?tier: "(Free|Premium)"[^\n]+?image: "([^"]+)"/g)].map((m)=>({id:m[1],name:m[2],event:m[3],eventLabel:m[4],tier:m[5],image:m[6]}));
export const templates=[...legacy,...extended];
assert(templates.length>0,"Expected built-in invitation designs");
assert.equal(new Set(templates.map(t=>t.id)).size,templates.length,"Template IDs must be unique");
for(const t of templates){assert(t.image.startsWith("/images/"),"Fixture artwork must be local");assert(existsSync("public"+t.image),"Missing artwork: "+t.image);}
const events=Array.from(new Map(templates.map((t,i)=>[t.event,{id:t.event,name:t.eventLabel,description:"Sample "+t.eventLabel+" invitations",hindiLabel:null,sortOrder:i}])).values());
const rows=templates.map((t,i)=>({id:t.id,name:t.name,tier:t.tier,priceMinor:0,salePriceMinor:null,isActive:true,isFeatured:i<8,sortOrder:templates.length-i}));
if(process.argv.includes("--serve")){
 createServer((req,res)=>{
  res.setHeader("Content-Type","application/json");
  res.setHeader("Access-Control-Allow-Origin","http://127.0.0.1:3000");
  res.setHeader("Access-Control-Allow-Methods","GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers","authorization, apikey, content-type, x-client-info, x-supabase-api-version, accept-profile");
  if(req.method==="OPTIONS"){res.writeHead(204).end();return;}
  if(req.method!=="GET"){res.writeHead(405).end(JSON.stringify({message:"Read-only test fixture"}));return;}
  const path=new URL(req.url,"http://127.0.0.1:54329").pathname;
  if(path==="/rest/v1/templates"){res.end(JSON.stringify(rows));return;}
  if(path==="/rest/v1/eventCategories"){res.end(JSON.stringify(events));return;}
  if(path==="/health"){res.end(JSON.stringify({ok:true}));return;}
  res.writeHead(401).end(JSON.stringify({message:"No authenticated users in fixture"}));
 }).listen(54329,"127.0.0.1",()=>console.log("Read-only fixture ready:",templates.length,"designs"));
}
