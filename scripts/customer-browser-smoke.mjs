import {occasions,allVideos} from "./motion-fixture.mjs";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {templates} from "./customer-catalog-fixture.mjs";
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const origin=process.env.CUSTOMER_TEST_ORIGIN||"http://127.0.0.1:3000";
// The MP4 fixtures need H.264/AAC. Use Chrome on GitHub's Ubuntu runner so
// the editor checks can finish before the no-JavaScript SEO crawl.
const executablePath=process.env.PLAYWRIGHT_EXECUTABLE_PATH;
const browser=await chromium.launch({
 headless:true,
 executablePath,
 channel:!executablePath && process.env.GITHUB_ACTIONS==="true" ? "chrome" : undefined,
 args:JSON.parse(process.env.PLAYWRIGHT_ARGS||"[]"),
});
const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true,reducedMotion:"reduce"});
page.setDefaultTimeout(20000);
let nativeDialogs=0;
page.on("dialog",async dialog=>{nativeDialogs++;await dialog.dismiss();});
async function open(path){
 const response=await page.goto(origin+path,{waitUntil:"domcontentloaded"});
 assert.equal(response?.status(),200,path+" HTTP status");
 await page.locator("main").waitFor({state:"visible"});
 assert.equal(await page.locator("main").count(),1,"Exactly one main landmark");
}
async function noOverflow(label){
 await page.evaluate(()=>document.fonts.ready);
 const size=await page.evaluate(()=>({content:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
 assert(size.content<=size.viewport+2,label+" overflows: "+JSON.stringify(size));
}
try{
 for(const width of [320,360,375,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:900});
  for(const path of ["/","/templates","/pricing","/demo","/login"]){
   await open(path);await noOverflow(path+" @"+width);
  }
  console.log("Responsive overflow smoke passed:",width);
 }
 // Check that the fixed support button docks into normal footer layout.
 for (const width of [320,390,768,1024,1440,1920]) {
  await page.setViewportSize({width,height:844});
  await open("/");
  const floating=page.locator('[data-whatsapp-placement="floating"]');
  const docked=page.locator('[data-whatsapp-placement="footer"]');
  await floating.waitFor({state:"visible"});
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  await floating.waitFor({state:"hidden"});
  await docked.waitFor({state:"visible"});
  await docked.scrollIntoViewIfNeeded();
  assert.equal(await docked.evaluate(el=>getComputedStyle(el).position),"static");
  const chat=await docked.boundingBox();
  const tagline=await page.getByText("Made with care for celebrations everywhere.",{exact:true}).boundingBox();
  assert(chat&&tagline);
  assert(chat.x>=tagline.x+tagline.width||chat.y>=tagline.y+tagline.height||tagline.x>=chat.x+chat.width||tagline.y>=chat.y+chat.height,"Footer chat overlaps tagline at "+width);
  assert(await docked.evaluate(el=>{const r=el.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("a")===el;}),"Footer WhatsApp link is covered at "+width);
  await noOverflow("Footer @"+width);
  await page.evaluate(()=>window.scrollTo(0,0));
  await floating.waitFor({state:"visible"});
 }
 console.log("WhatsApp footer overlap and scroll restoration passed at six widths");
 await page.setViewportSize({width:390,height:844});
 for (const path of ["/", "/pricing"]) {
  await open(path);
  const plans = page.locator(path === "/" ? "#pricing article" : "main article");
  const free = plans.filter({has:page.getByRole("heading",{name:"Free",exact:true})});
  assert.equal(await free.count(),1);
  await free.getByText("Download an MP4 video",{exact:true}).waitFor();
  await free.getByText("Download an animated HTML invitation",{exact:true}).waitFor();
  assert.equal(await free.getByText(/Publish links|Download PNG/).count(),0,"Legacy card features stay separate");
  assert.equal(await plans.filter({has:page.getByRole("heading",{name:"Personal",exact:true})}).getByText("Digital sharing",{exact:true}).count(),0);
  assert.equal(await page.getByText("Paid plan checkout",{exact:true}).count(),path==="/pricing"?1:0);
 }
 console.log("Free feature availability and paid-plan messaging passed");
 for (const width of [320,390,768,1024,1440,1920]) {
  await page.setViewportSize({width,height:900});
  for (const path of ["/","/pricing"]) {
   await open(path);
   const plans=page.locator("[data-pricing-plans]");
   const cards=plans.locator("[data-pricing-plan]");
   assert.equal(await cards.count(),1);
   assert.equal(await cards.first().getAttribute("data-pricing-plan"),"Free");
   assert.equal(await cards.first().getByRole("link",{name:"Start for Free"}).getAttribute("href"),"/create");
   assert.equal(await plans.getByRole("button").count(),0);
   await noOverflow("Free plan "+path+" @"+width);
   if(path==="/"){
    assert.equal(await page.locator("[data-plan-comparison]").count(),0);
    continue;
   }
   await page.locator("summary").filter({hasText:"Compare free features"}).click();
   const comparison=page.locator("[data-plan-comparison]");
   assert.equal(await comparison.locator("tbody tr").count(),7);
   assert.equal(await comparison.getByText("Available",{exact:true}).count(),6);
   assert.equal(await comparison.getByText("Not launched",{exact:true}).count(),12);
   assert.equal(await comparison.getByText("Coming soon",{exact:true}).count(),2);
   const scroller=page.getByRole("region",{name:"Scrollable pricing comparison"});
   if(width<680)assert(await scroller.evaluate(el=>el.scrollWidth>el.clientWidth),"Comparison can scroll on mobile");
   await noOverflow("Premium pricing "+path+" @"+width);
  }
 }
 console.log("Free-only pricing, no checkout and responsive planned feature comparison passed");
 // Public browsing should not repeat the same artwork/layout/palette family.
 await page.setViewportSize({width:1440,height:900});await open("/");
 async function uniqueFamilies(scope,label){
  const families=await scope.locator("[data-template-family]").evaluateAll(nodes=>nodes.map(n=>n.getAttribute("data-template-family")));
  assert(families.length>0,label+" has designs");
  assert.equal(new Set(families).size,families.length,label+" repeats a visual family");
 }
 await uniqueFamilies(page.locator("#templates"),"Homepage");
 await open("/templates");
 const finder=page.getByRole("searchbox",{name:"Search invitation templates"});
 const ids=()=>page.locator("main [data-template-id]").evaluateAll(nodes=>nodes.map(el=>el.dataset.templateId));
 const videos=occasions.wedding;
 assert.deepEqual(await ids(),allVideos);
 await uniqueFamilies(page.locator("main"),"Video gallery");
 for(const [term,id] of [["royal","royal-baraat"],["ivory garden","ivory-garden"],["first birthday","candle-wishes"],["रोका","golden-promise"],["silent","ivory-garden"]]){
   await finder.fill(term);
   await page.waitForFunction(()=>document.querySelectorAll("main [data-template-id]").length===1);
   assert.deepEqual(await ids(),[id]);
 }
 for(const term of ["fictional-nonexistent-design","Royal Heritage Celebration"]){
   await finder.fill(term);
   await page.getByText(/No matching videos/).waitFor();
   assert.deepEqual(await ids(),[]);
 }
 await finder.clear();
 const occasion=page.getByRole("combobox",{name:"Occasion",exact:true});
 for(const value of ["wedding","birthday","haldi","mehendi","engagement","anniversary","baby-shower","housewarming","festival","party","sangeet","reception","other"]){
   await occasion.selectOption(value);
   await page.waitForFunction(value=>new URLSearchParams(location.search).get("event")===value,value);
   await page.locator('[data-template-id="'+occasions[value][0]+'"]').waitFor();
   assert.deepEqual(await ids(),occasions[value]);
 }
 for(const id of videos){
   await open("/templates/"+id);
   await page.waitForFunction(()=>{const v=document.querySelector("main video");return v&&v.readyState>1&&Math.abs(v.currentTime-17)<0.1});
   await page.getByLabel("Bride",{exact:true}).fill("Aditi");
   await page.getByRole("button",{name:id==="royal-baraat"?"Events":"Initials",exact:true}).click();
   await page.getByRole("button",{name:"Wedding",exact:true}).click();
   assert.equal(await page.getByLabel("Bride",{exact:true}).inputValue(),"Aditi");
   await noOverflow(id);
   await page.setViewportSize({width:320,height:800});await noOverflow(id+" mobile");
   assert.equal(await page.locator('[data-whatsapp-placement="floating"]').count(),0,"Editor controls must be uncovered");
   await page.getByRole("button",{name:"Animated invite",exact:true}).waitFor();
 }
 for(const id of allVideos){
   if(videos.includes(id))continue;
   await open("/templates/"+id);
   const ready=t=>page.waitForFunction(t=>{const v=document.querySelector("main video");return v&&v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-t)<.1},t);
   await ready(4);
   await page.getByLabel("Name or names").fill("Aditi");
   await page.getByRole("button",{name:"When & where"}).click();
   await ready(12);
   await page.getByLabel("Venue",{exact:true}).fill("Rose Garden");
   await page.getByRole("button",{name:"Host",exact:true}).click();
   await ready(21);
   await page.getByRole("button",{name:"Invitation",exact:true}).click();
   assert.equal(await page.getByLabel("Name or names").inputValue(),"Aditi");
   assert.equal(await page.locator('main input[type="file"][accept*="audio"]').count(),1);
   await noOverflow(id+" mobile");
 }
 console.log("All 14 video editors, search, image exclusion and all 13 occasions passed");
 await page.setViewportSize({width:1440,height:900});await open("/");
 await page.getByRole("button",{name:"Invitations",exact:true}).click();
 await page.locator("#desktop-invitations-menu").waitFor({state:"visible"});
 await page.keyboard.press("Escape");
 await page.locator("#desktop-invitations-menu").waitFor({state:"hidden"});
 await page.setViewportSize({width:390,height:844});await open("/");
 await page.getByRole("button",{name:"Open menu"}).click();
 await page.getByRole("button",{name:"Invitations",exact:true}).click();
 await page.locator("#mobile-invitations-menu").waitFor({state:"visible"});
 assert.equal(await page.locator('#mobile-invitations-menu a[href="/occasions/engagement"]').count(),1);
 await page.keyboard.press("Escape");
 await page.locator("#mobile-invitations-menu").waitFor({state:"hidden"});
 await page.keyboard.press("Escape");
 await page.locator("#mobile-site-menu").waitFor({state:"hidden"});
 await page.locator('#categories a[href="/occasions/wedding"]').click();
 await page.waitForURL("**/occasions/wedding");
 assert.deepEqual(await ids(),videos);
 await open("/");
 await page.locator("#faq summary").first().click();
 assert(await page.locator("#faq details").first().evaluate(e=>e.open));
 console.log("Navigation, occasion filter and FAQ passed");
 await open("/templates?event=wedding");
 const search=page.getByRole("searchbox",{name:"Search invitation templates"});
 await search.fill("royal");
 await page.locator('[data-template-id="royal-baraat"] a').click();
 await page.waitForURL("**/templates/royal-baraat");
 await page.goBack();
 await page.waitForURL("**/templates?**");
 await page.waitForFunction(()=>document.querySelector('input[type=search]')?.value==="royal");
 assert.equal(await search.inputValue(),"royal");
 // A previous invitation may still use this design. Exercise the legacy editing path.
 await open("/create/details?template=wedding-royal-7");
 await page.getByRole("button",{name:"Add event-specific details"}).click();
 await page.getByRole("button",{name:"Use basic form"}).click();
 await page.getByRole("dialog",{name:"Remove guided details?"}).waitFor({state:"visible"});
 await page.getByRole("button",{name:"Remove details",exact:true}).click();
 await page.getByRole("dialog",{name:"Remove guided details?"}).waitFor({state:"hidden"});
 const limits = [["Heading / blessing",80],["Names or title",180],["Invitation message",500],["Date & time (display text)",120],["Venue",300],["RSVP contact",120]];
 for (const [label, limit] of limits) {
  const field=page.getByLabel(label,{exact:true});
  assert.equal(await field.getAttribute("maxlength"),String(limit),label+" maxLength");
  const original=await field.inputValue();
  await field.fill("x".repeat(limit+20));
  assert.equal((await field.inputValue()).length,limit,label+" input capped");
  await field.fill(original);
 }
 console.log("Invitation text input limits passed");
 await page.getByLabel("Names or title",{exact:true}).fill("Aarav Sharma & Ananya वर्मा — विवाह समारोह");
 await page.getByLabel("Venue",{exact:true}).fill("Sample garden venue, Jaipur — a long illustrative address for checking text wrapping on a small phone");
 await page.getByRole("link",{name:"Continue to Design"}).click();
 await page.waitForURL("**/editor");
 const schedule=page.getByRole("region",{name:"Celebration functions"});
 for(const name of ["Haldi","Mehendi","Sangeet"]) await schedule.getByRole("button",{name,exact:true}).click();
 for(const [i,time] of ["2028-02-14T10:00","2028-02-14T14:00","2028-02-14T18:00"].entries()){
  const group=schedule.getByRole("group",{name:"Function "+(i+1),exact:true});
  await group.getByLabel("Exact date & time (IST, optional)",{exact:true}).fill(time);
  await group.getByLabel("Venue / address",{exact:true}).fill("Sample venue "+(i+1)+", Jaipur");
  await group.getByLabel("Dress code / special note",{exact:true}).fill("Fictional note "+(i+1));
 }
 assert.equal(await schedule.getByRole("group",{name:"Function 1",exact:true}).getByLabel("Function name",{exact:true}).getAttribute("maxlength"),"80");
 assert.equal(await schedule.getByRole("group",{name:"Function 1",exact:true}).getByLabel("Venue / address",{exact:true}).getAttribute("maxlength"),"300");
 await schedule.getByRole("button",{name:"One schedule page",exact:true}).click();
 await page.getByRole("heading",{name:"Celebration schedule",exact:true}).waitFor();
 await schedule.getByRole("button",{name:"Separate function pages",exact:true}).click();
 await page.getByRole("heading",{name:"Haldi",exact:true}).waitFor();
 await schedule.getByRole("button",{name:"Move function 3 up",exact:true}).click();
 assert.equal(await schedule.getByRole("group",{name:"Function 2",exact:true}).getByLabel("Function name",{exact:true}).inputValue(),"Sangeet");
 await schedule.getByRole("button",{name:"Move function 2 down",exact:true}).click();
 await schedule.getByRole("button",{name:"One schedule page",exact:true}).click();
 console.log("Three same-day functions, exact IST times, individual layout and reorder passed");
 await page.getByRole("button",{name:"Sans",exact:true}).click();
 await page.getByRole("button",{name:"Undo",exact:true}).click();
 await page.getByRole("button",{name:"Redo",exact:true}).click();
 const coverControls=page.getByRole("region",{name:"Cover customization"});
 await coverControls.getByRole("button",{name:"Add text (0/4)",exact:true}).click();
 await coverControls.getByLabel("Text 1",{exact:true}).fill("With love from our families");
 await coverControls.getByLabel("Text colour",{exact:true}).selectOption("forest");
 await coverControls.getByLabel("Content position",{exact:true}).selectOption("upper");
 await coverControls.getByLabel("Guest opening",{exact:true}).selectOption("doors");
 await page.locator('[data-design-version="3"]').first().getByText("With love from our families",{exact:true}).waitFor();
 await noOverflow("Editor @390");
 await page.getByRole("button",{name:"Save on this device",exact:true}).click();
 await page.getByText("Saved on this device. Open Resume invitation from the homepage later.",{exact:true}).waitFor();
 await page.getByRole("link",{name:"Preview Invitation"}).click();
 await page.waitForURL("**/preview");
 await page.locator('[data-design-version="3"]').first().getByText("With love from our families",{exact:true}).waitFor();
 await noOverflow("Preview @390");
 console.log("Gallery restore, design editing, custom modal and local save passed");
 await open("/resume");
 await page.getByRole("button",{name:"Restore saved copy"}).click();
 await page.getByRole("dialog",{name:"Restore saved invitation?"}).waitFor({state:"visible"});
 await page.getByRole("button",{name:"Restore invitation",exact:true}).click();
 await page.getByText("Invitation restored.",{exact:true}).waitFor();
 await page.getByRole("link",{name:"Continue editing"}).click();
 await page.getByRole("heading",{name:"Celebration schedule",exact:true}).waitFor();
 assert.equal(await page.getByRole("region",{name:"Celebration functions"}).getByRole("group",{name:/^Function [123]$/}).count(),3);
 await open("/resume");
 await page.getByRole("button",{name:"Clear device copy",exact:true}).click();
 await page.getByRole("dialog",{name:"Clear saved invitation?"}).waitFor({state:"visible"});
 await page.getByRole("button",{name:"Cancel",exact:true}).click();
 await page.getByRole("dialog").waitFor({state:"hidden"});
 await open("/demo");
 await page.getByRole("button",{name:"Attending",exact:true}).click();
 await page.getByText("Sample response selected: Attending. Nothing was submitted.").waitFor();
 console.log("Draft recovery and demo RSVP passed");
 for(const t of templates){
  await open("/preview?template="+encodeURIComponent(t.id));
  await page.getByRole("heading",{name:"Template preview",exact:true}).waitFor();
  await page.getByRole("link",{name:"Customize this template"}).waitFor();
  await page.locator("main img").first().scrollIntoViewIfNeeded();
  await page.locator("main img").first().evaluate(img=>img.decode());
  assert.equal(await page.locator('[data-design-version="3"]').count(),1,t.id+" uses the full-canvas renderer");
  await noOverflow(t.id+" @390");
 }
 assert.equal(nativeDialogs,0,"Native browser dialogs must not open in tested flows");
 console.log("All",templates.length,"built-in template preview routes, artwork and mobile overflow checks passed");
 // Export test uses a fictional saved device draft only. No account or live DB writes.
 await open("/resume");await page.getByRole("button",{name:"Restore saved copy"}).click();await page.getByRole("button",{name:"Restore invitation",exact:true}).click();
 await page.getByRole("link",{name:"Continue editing"}).click();
 await page.getByRole("link",{name:"Preview Invitation"}).click();
 for(const format of ["PNG","JPG","PDF"]){
  const pending=page.waitForEvent("download",{timeout:90000});
  await page.getByRole("button",{name:"Download invitation as "+format}).click();
  const file=await pending;const bytes=await readFile(await file.path());
  assert(bytes.length>1000,format+" export appears empty");
  if(format==="PNG")assert.equal(bytes.subarray(1,4).toString(),"PNG");
  else if(format==="JPG")assert.equal(bytes.subarray(0,2).toString("hex"),"ffd8");
  else assert.equal(bytes.subarray(0,4).toString(),"%PDF");
  console.log(format,"export file generated and header verified");
 }
 console.log("Customer browser fixture smoke passed");
}finally{await browser.close();}
