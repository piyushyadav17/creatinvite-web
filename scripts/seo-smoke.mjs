import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const origin=process.env.SEO_TEST_ORIGIN||"http://127.0.0.1:3000";
const canonical="https://www.createinvite.in";
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,args:JSON.parse(process.env.PLAYWRIGHT_ARGS||"[]")});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},userAgent:"Googlebot",javaScriptEnabled:false});
 const req=page.request;
 await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
 assert.equal(await page.locator('link[rel="icon"][sizes="96x96"]').getAttribute("href"),"/favicon.png");
 assert.equal(await page.locator('link[rel="apple-touch-icon"]').getAttribute("href"),"/apple-icon.png");
 for(const [path,size] of [["/favicon.png",96],["/apple-icon.png",180]]){
  const response=await req.get(origin+path);assert.equal(response.status(),200,path);
  const bytes=await response.body();assert.equal(bytes.subarray(1,4).toString(),"PNG");
  assert.equal(bytes.readUInt32BE(16),size);assert.equal(bytes.readUInt32BE(20),size);
 }
 const ico=await req.get(origin+"/favicon.ico");assert.equal(ico.status(),200);
 const iconBytes=await ico.body();assert.equal(iconBytes.readUInt16LE(2),1);assert.equal(iconBytes.readUInt16LE(4),3);
 assert.deepEqual([6,22,38].map(i=>iconBytes[i]),[16,32,48]);
 assert.equal((await req.get(origin+"/images/logo0.png")).status(),404);
 console.log("Branded ICO, PNG, Apple icon metadata and removed legacy logo passed");
 const xml=await req.get(origin+"/sitemap.xml");assert.equal(xml.status(),200);
 const urls=[...(await xml.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert(urls.length>=31,"Sitemap includes guides, categories and public templates");
 assert.equal(new Set(urls).size,urls.length,"Unique sitemap URLs");
 const robots=await (await req.get(origin+"/robots.txt")).text();
 assert(robots.includes("Sitemap: "+canonical+"/sitemap.xml"));
 for(const bot of ["OAI-SearchBot","PerplexityBot","GPTBot","Google-Extended"])assert(robots.includes(bot),bot);
 const llms=await req.get(origin+"/llms.txt");assert.equal(llms.status(),200);assert((await llms.text()).includes("CreateInvite"));
 const titles=new Set(),descriptions=new Set(),ogPaths=new Set();let structured=0;
 for(const url of urls){
  assert(url.startsWith(canonical+"/"));const path=new URL(url).pathname;assert(!/^\/(admin|account|dashboard|i|create|editor|preview|support|login)(\/|$)/.test(path));
  const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200,path);
  const title=await page.title(),description=await page.locator('meta[name="description"]').getAttribute("content");
  assert(title&&description,path+" title & description");assert(!titles.has(title),"Duplicate title "+title);titles.add(title);assert(!descriptions.has(description),"Duplicate description "+path);descriptions.add(description);
  assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).href,url,path+" canonical");
  assert(!/noindex/i.test(await page.locator('meta[name="robots"]').getAttribute("content")||""),path+" indexable");
  assert.equal(new URL(await page.locator('meta[property="og:url"]').getAttribute("content")).href,url);
  const image=await page.locator('meta[property="og:image"]').first().getAttribute("content");assert(image?.startsWith(canonical+"/"));ogPaths.add(new URL(image).pathname);
  assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute("content"),"summary_large_image");
  assert.equal(await page.locator("h1").count(),1,path+" has one H1");
  const scripts=await page.locator('script[type="application/ld+json"]').allTextContents();for(const s of scripts){const schema=JSON.parse(s);assert(schema["@context"]&&schema["@type"]);structured++;}
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),path+" mobile overflow");
 }
 for(const image of ogPaths){const response=await req.get(origin+image);assert.equal(response.status(),200,image);const bytes=await response.body();assert.equal(bytes.subarray(1,4).toString(),"PNG",image+" PNG");assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);}
 for(const path of ["/login","/create","/editor","/preview","/invitation","/support","/admin"]){const response=await req.get(origin+path,{maxRedirects:0});assert(/noindex/i.test(response.headers()["x-robots-tag"]||""),path+" private noindex header");}
 for(const path of ["/this-page-does-not-exist","/occasions/not-a-real-event","/templates/not-a-real-template","/blog/not-a-real-guide","/i/invalid"]){const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});assert.equal(response.status(),404,path+" HTTP 404");}
 console.log("SEO passed: "+urls.length+" sitemap URLs, "+structured+" JSON-LD objects, "+ogPaths.size+" social images, private noindex and invalid routes");
}finally{await browser.close();}
