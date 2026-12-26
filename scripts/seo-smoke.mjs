import {occasions,allVideos} from "./motion-fixture.mjs";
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
 const sitemapXml=await xml.text();
 const urls=[...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert(sitemapXml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'),"Image sitemap namespace");
 const artworkByPage=new Map(),modifiedByPage=new Map();
 for(const entry of sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)){
  const path=entry[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod=entry[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  if(lastmod)modifiedByPage.set(path,lastmod);
  const images=[...entry[1].matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>m[1]);
  if(path&&new URL(path).pathname.startsWith("/templates/")){
   assert.equal(images.length,1,path+" has one artwork entry");
   assert(images[0].startsWith(canonical+"/"),path+" canonical artwork URL");
   assert(/^\/(images\/invite\/|api\/template-artwork\/)/.test(new URL(images[0]).pathname),path+" public artwork only");
   artworkByPage.set(path,images[0]);
  }else assert.equal(images.length,0,"Non-template sitemap entry has no artwork");
 }
 assert.deepEqual([...artworkByPage.keys()].sort(),[...allVideos].sort().map(id=>canonical+"/templates/"+id),"Only active video invitations in the design sitemap");
 assert(urls.length>=31,"Sitemap includes guides, categories and public templates");
 assert.equal(new Set(urls).size,urls.length,"Unique sitemap URLs");
 assert.deepEqual(urls.filter(url=>url.startsWith(canonical+"/occasions/")).sort(),
  Object.keys(occasions).map(event=>canonical+"/occasions/"+event).sort(),"One public page per occasion");
 assert(urls.every(url=>!new URL(url).search&&!new URL(url).hash),"Clean sitemap URLs");
 const robots=await (await req.get(origin+"/robots.txt")).text();
 assert(robots.includes("Sitemap: "+canonical+"/sitemap.xml"));
 for(const bot of ["OAI-SearchBot","PerplexityBot","GPTBot","Google-Extended"])assert(robots.includes(bot),bot);
 const llms=await req.get(origin+"/llms.txt");assert.equal(llms.status(),200);assert((await llms.text()).includes("CreateInvite"));
 const incoming=new Map();
 const titles=new Set(),descriptions=new Set(),ogPaths=new Set();let structured=0;
 for(const url of urls){
  assert(url.startsWith(canonical+"/"));const path=new URL(url).pathname;assert(!/^\/(admin|account|dashboard|i|create|editor|preview|support|login)(\/|$)/.test(path));
  const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});assert.equal(response.status(),200,path);
  const links=await page.locator("a[href]").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href")));
  for(const target of new Set(links)){
    if(!target.startsWith("/") || target===path)continue;
    if(!incoming.has(target))incoming.set(target,new Set());
    incoming.get(target).add(path);
  }
  if(path.startsWith("/blog/"))assert(links.some(h=>h.startsWith("/templates/")),path+" includes a real design");
  if(path.startsWith("/occasions/"))assert(links.some(h=>h.startsWith("/blog/")),path+" links to its guide");
  const title=await page.title(),description=await page.locator('meta[name="description"]').getAttribute("content");
  assert(title&&description,path+" title & description");assert(!titles.has(title),"Duplicate title "+title);titles.add(title);assert(!descriptions.has(description),"Duplicate description "+path);descriptions.add(description);
  assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).href,url,path+" canonical");
  assert(!/noindex/i.test(await page.locator('meta[name="robots"]').getAttribute("content")||""),path+" indexable");
  assert.equal(new URL(await page.locator('meta[property="og:url"]').getAttribute("content")).href,url);
  const image=await page.locator('meta[property="og:image"]').first().getAttribute("content");assert(image?.startsWith(canonical+"/"));ogPaths.add(new URL(image).pathname);
  if(/^\/(templates|occasions)\//.test(path))assert.equal(image,canonical+path+"/og");
  assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute("content"),"summary_large_image");
  assert.equal(await page.locator("h1").count(),1,path+" has one H1");
  const data=(await page.locator('script[type="application/ld+json"]').allTextContents()).map(s=>JSON.parse(s));
  for(const schema of data){assert(schema["@context"]&&schema["@type"]);structured++;}
  const heading=await page.locator("h1").textContent();
  if(path.startsWith("/occasions/")){
   const collection=data.find(s=>s["@type"]==="CollectionPage");
   assert.equal(collection?.url,url,path);
   assert.equal(collection.name,heading);
   assert.equal(collection.description,description);
   assert.equal(await page.locator("main > p").first().textContent(),description);
   const expected=occasions[path.split("/").pop()].map(id=>"/templates/"+id);
   assert.deepEqual(collection.mainEntity.itemListElement.map(item=>item.url),expected.map(href=>canonical+href));
   assert.deepEqual(await page.locator("#designs a").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href"))),expected);
   if(path==="/occasions/engagement"){
    assert.match(heading,/Roka/);
    assert.match(await page.locator('main p[lang="hi"]').textContent(),/रोका/);
    assert(links.includes("/blog/engagement-invitation-wording"));
   }
  }
  if(path.startsWith("/blog/")){
   const post=data.find(s=>s["@type"]==="BlogPosting");
   assert.equal(post?.headline,heading);
   assert.equal(post.description,description);
   assert.equal(post.mainEntityOfPage,url);
   assert.equal(post.dateModified,modifiedByPage.get(url));
   assert.equal(post.dateModified,await page.locator("article header time").last().getAttribute("datetime"));
   const related=await page.locator("main section article h3 a").evaluateAll(nodes=>nodes.map(a=>a.getAttribute("href")));
   assert.equal(new Set(related).size,3,path+" has three distinct related guides");
   assert(related.every(href=>href.startsWith("/blog/")&&href!==path&&urls.includes(canonical+href)),path+" related links");
  }
  if(path==="/whatsapp-invitation-maker"){
   assert.match(description,/MP4/);
   assert(links.includes("/occasions/engagement")&&links.includes("/blog/send-invitations-on-whatsapp"));
  }
  if(artworkByPage.has(url)){
   const artwork=artworkByPage.get(url),artworkPath=new URL(artwork).pathname;
   const images=await page.locator("main img").evaluateAll(elements=>elements.map(img=>({src:img.getAttribute("src"),alt:img.getAttribute("alt")})));
   const matching=images.filter(img=>{
    if(!img.src)return false;
    const source=new URL(img.src,origin);
    return (source.searchParams.get("url")||source.pathname)===artworkPath;
   });
   assert.equal(matching.filter(img=>img.alt?.trim()).length,1,path+" one descriptive artwork alt");
   const alt=matching.find(img=>img.alt?.trim()).alt;
   assert(alt.toLowerCase().includes("invitation"),path+" artwork alt describes invitation");
   assert(/max-image-preview:\s*large/i.test(await page.locator('meta[name="robots"]').getAttribute("content")||""),path+" image preview metadata");
   const template=data.find(s=>s["@type"]==="WebPage");
   assert.equal(template?.description,description);
   const parent=Object.keys(occasions).find(event=>occasions[event].includes(path.split("/").pop()));
   assert.equal(template.isPartOf.url,canonical+"/occasions/"+parent);
   assert(data.some(s=>s["@type"]==="WebPage"&&s.primaryImageOfPage?.contentUrl===artwork&&s.primaryImageOfPage?.description===alt),path+" image schema matches artwork");
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),path+" mobile overflow");
 }
 for(const path of ["/templates?favorites=1","/templates?restore=1","/templates?q=roka","/occasions/engagement?favorites=1"]){
  const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200,path);
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"),/noindex/i,path);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),canonical+path.split("?")[0]);
 }
 const weak=urls.map(url=>new URL(url).pathname).filter(path=>/^\/(templates|blog)\//.test(path)&&(incoming.get(path)?.size||0)<2);
 assert.deepEqual(weak,[],"Designs and guides need two distinct referring pages");
 console.log("Every guide and design has at least two referring sitemap pages");
 for(const artwork of new Set(artworkByPage.values())){
  const response=await req.get(origin+new URL(artwork).pathname);
  assert.equal(response.status(),200,artwork+" crawlable");
  assert(/^image\//i.test(response.headers()["content-type"]||""),artwork+" image MIME type");
  assert(!/noindex/i.test(response.headers()["x-robots-tag"]||""),artwork+" indexable");
 }
 console.log("Image SEO passed: "+artworkByPage.size+" template pages, "+new Set(artworkByPage.values()).size+" distinct artwork URLs");
 for(const image of ogPaths){const response=await req.get(origin+image);assert.equal(response.status(),200,image);const bytes=await response.body();assert.equal(bytes.subarray(1,4).toString(),"PNG",image+" PNG");assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);}
 for(const path of ["/login","/create","/editor","/preview","/invitation","/support","/admin"]){const response=await req.get(origin+path,{maxRedirects:0});assert(/noindex/i.test(response.headers()["x-robots-tag"]||""),path+" private noindex header");}
 for(const path of ["/this-page-does-not-exist","/occasions/not-a-real-event","/templates/not-a-real-template","/blog/not-a-real-guide","/i/invalid"]){const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});assert.equal(response.status(),404,path+" HTTP 404");}
 console.log("SEO passed: "+urls.length+" sitemap URLs, "+structured+" JSON-LD objects, "+ogPaths.size+" social images, private noindex and invalid routes");
}finally{await browser.close();}
