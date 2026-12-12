import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {mkdir} from "node:fs/promises";
const {chromium,devices}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const origin=process.env.CUSTOMER_TEST_ORIGIN||"http://127.0.0.1:3000";
assert(origin.startsWith("http://127.0.0.1:"),"UX fixture tests must remain local");
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,args:JSON.parse(process.env.PLAYWRIGHT_ARGS||"[]")});
const state=async(patch)=>{if(patch)await fetch("http://127.0.0.1:54329/test/state",{method:"POST",body:JSON.stringify(patch)});return (await fetch("http://127.0.0.1:54329/test/state")).json();};
const artifactDir=process.env.QA_SCREENSHOT_DIR;
if(artifactDir)await mkdir(artifactDir,{recursive:true});
let passed=0;
const pass=message=>{passed++;console.log("PASS",message);};
async function screenshot(page,name){if(artifactDir)await page.screenshot({path:artifactDir+"/after-"+name+".png",caret:"initial"});}
async function login(page,newUser=false){
 await state({profileComplete:!newUser});
 await page.getByLabel("Email address",{exact:true}).fill("fictional@example.test");
 await page.getByRole("button",{name:"Send verification code",exact:true}).click();
 await page.getByLabel("Verification code",{exact:true}).fill("000000");
 await page.getByRole("button",{name:"Verify & Continue",exact:true}).click();
 await page.getByRole("alert").filter({hasText:"Invalid or expired"}).waitFor();
 await page.clock.install();await page.clock.fastForward(61000);
 await page.getByRole("button",{name:"Resend code",exact:true}).click();
 await page.getByLabel("Verification code",{exact:true}).fill("999999");await page.getByRole("button",{name:"Verify & Continue",exact:true}).click();await page.getByRole("alert").filter({hasText:"Invalid or expired"}).waitFor();
 await page.getByLabel("Verification code",{exact:true}).fill("123456");
 await page.getByRole("button",{name:"Verify & Continue",exact:true}).click();
 if(newUser){
  await page.getByPlaceholder("First name *",{exact:true}).fill("Fictional");
  await page.getByRole("radio",{name:"Prefer not to say",exact:true}).check();
  await page.getByRole("button",{name:"Continue",exact:true}).click();
 }
}
try{
 const ctx=await browser.newContext({...devices["Pixel 7"],reducedMotion:"reduce"});
 const page=await ctx.newPage();page.setDefaultTimeout(20000);
 await state({reset:true,profileComplete:true});
 const sitemap=()=>page.request.get(origin+"/sitemap.xml");
 try{
  await state({catalogMode:"inactive"});
  const inactive=await sitemap();
  assert.equal(inactive.status(),200);
  assert(!(await inactive.text()).includes("blush-rose-engagement"));
  for(const suffix of ["","/og"])assert.equal((await page.request.get(origin+"/templates/blush-rose-engagement"+suffix)).status(),404);
  assert(!(await (await page.request.get(origin+"/blog/engagement-invitation-wording")).text()).includes('href="/templates/blush-rose-engagement"'));
  await state({catalogMode:"empty"});
  const empty=await sitemap();
  assert.equal(empty.status(),200);
  const xml=await empty.text();
  assert(xml.includes("/templates/royal-baraat")&&xml.includes("/templates/ivory-garden")&&xml.includes("/blog/"));
  await state({catalogMode:"outage"});
  const offline=await sitemap();
  assert.equal(offline.status(),200);
  assert.equal(await offline.text(),xml);
  await page.goto(origin+"/templates");
  assert.equal(await page.locator("[data-template-id]").count(),2);
 }finally{await state({catalogMode:"active"});}
 assert(!(await (await sitemap()).text()).includes("blush-rose-engagement"));
 pass("Video catalog stays available when the legacy catalog is offline or empty");
 for(const event of ["birthday","engagement","haldi","housewarming"]){
  await page.goto(origin+"/occasions/"+event);
  await page.getByText(/No video invitations for this occasion/).waitFor();
  assert.equal(await page.locator("[data-template-id]").count(),0);
 }
 pass("No image designs on non-wedding occasions on a Pixel 7 viewport");
 await page.goto(origin+"/");
 await page.getByRole("link",{name:"Create Free Video",exact:true}).first().click();
 await page.waitForURL("**/create?pricing=free");
 await page.locator('[data-template-id="royal-baraat"]').waitFor();
 await page.goto(origin+"/templates?event=birthday&pricing=free");
 const filters=page.getByRole("combobox",{name:"Occasion"});
 const selected=event=>page.waitForFunction(e=>document.querySelector("select")?.value===e,event);
 await selected("birthday");
 await page.reload();await selected("birthday");
 await filters.selectOption("wedding");await selected("wedding");
 await page.goBack();await selected("birthday");await page.goForward();await selected("wedding");
 await page.goto(origin+"/templates?event=birthday&pricing=premium");
 await page.getByText(/No video invitations for this occasion/).waitFor();
 await page.getByRole("link",{name:"Browse wedding videos"}).click();
 await page.waitForURL("**/templates");
 await filters.selectOption("wedding");
 const search=page.getByRole("searchbox",{name:"Search invitation templates"});
 await search.pressSequentially("Royal Baraat",{delay:1});assert.equal(await search.inputValue(),"Royal Baraat");
 await page.locator('[data-template-id="royal-baraat"]').waitFor();await search.fill("");
 pass("Occasion selection, legacy URLs, navigation, history and rapid search");
 const favorite=page.getByRole("button",{name:/^Favorite /}).first();await favorite.waitFor({state:"visible"});await favorite.click();
 await page.getByRole("button",{name:/^Saved templates \(1\)/}).click();
 await page.getByRole("button",{name:/^Remove favorite /}).waitFor();
 await page.goto(origin+"/");
 assert.equal(await page.getByRole("heading",{name:"Saved templates",exact:true}).count(),0);
 assert.equal(await page.getByRole("heading",{name:"Your saved invitations",exact:true}).count(),0);
 assert(await page.locator("main > section").first().getByRole("heading",{level:1}).count());
 await page.goto(origin+"/templates?favorites=1");await page.getByRole("button",{name:/^Remove favorite /}).click();await page.getByText("No saved templates yet",{exact:true}).waitFor();
 pass("Guest favorite survives homepage visit; gallery removal works and hero remains first");
 // Fictional draft setup through the same session persistence used by the app.
 await page.goto(origin+"/preview");await page.getByRole("link",{name:"Share text on WhatsApp",exact:true}).waitFor();
 const fixtureDraft=await page.evaluate(()=>{
  const data=JSON.parse(sessionStorage.getItem("createinvite-session"));
  data.state.draft={...data.state.draft,names:"Test & O'Neil — आरव 🎉",message:"पहली पंक्ति\nSecond & third? 100%",hosts:"Fictional hosts",photos:[],cardMode:"multi",scheduleLayout:"individual",schedule:[{name:"Haldi",dateTime:"14 Feb 2028, 10 AM",venue:"Fictional Garden",note:"Yellow"}],customPages:[{title:"Welcome",body:"Fictional details",paper:"sage"}],font:"sans",align:"left",paper:"blush"};
  sessionStorage.setItem("createinvite-session",JSON.stringify(data));return data.state.draft;
 });
 await page.reload();const share=page.getByRole("link",{name:"Share text on WhatsApp",exact:true});await share.waitFor();
 const destination=new URL(await share.getAttribute("href"));
 assert.equal(destination.origin,"https://wa.me");assert(destination.searchParams.get("text").includes(fixtureDraft.names));assert(destination.searchParams.get("text").includes(fixtureDraft.message));assert(!destination.searchParams.get("text").includes("/preview"));
 await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{window.__copied=text;}}}));
 await page.getByRole("button",{name:"Copy message",exact:true}).click();await page.getByText("Message copied.",{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.__copied),destination.searchParams.get("text"));
 await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw new Error("denied");}}}));
 await page.getByRole("button",{name:"Copy message",exact:true}).click();const manual=page.getByRole("dialog",{name:"Copy manually",exact:true});await manual.waitFor();assert.equal(await manual.getByRole("textbox").inputValue(),destination.searchParams.get("text"));await page.keyboard.press("Escape");
 await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:undefined}));await page.getByRole("button",{name:"Copy message",exact:true}).click();await manual.waitFor();await page.keyboard.press("Escape");
 pass("Hindi, English, multiline, apostrophe, emoji, ampersand and percent preserved; copy success, denied and unsupported fallbacks");
 await page.getByRole("button",{name:"Publish invitation",exact:true}).click();const auth=page.getByRole("dialog",{name:"Sign in to publish",exact:true});await auth.waitFor();await screenshot(page,"publish-auth-pixel7");
 await page.keyboard.press("Escape");assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("createinvite-session")).state.draft),fixtureDraft);
 await page.getByRole("button",{name:"Publish invitation",exact:true}).click();await auth.waitFor();await page.reload();await page.getByRole("button",{name:"Continue publishing",exact:true}).click();await auth.waitFor();
 await state({otpFail:true});await auth.getByLabel("Email address",{exact:true}).fill("fictional@example.test");await auth.getByRole("button",{name:"Send verification code",exact:true}).click();await auth.getByRole("alert").waitFor();await state({otpFail:false});
 await login(page);
 const confirmation=page.getByRole("dialog",{name:"Publish invitation?",exact:true});await confirmation.waitFor();assert.equal((await state()).publishCalls,0);
 assert.deepEqual(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("createinvite-session")).state.draft),fixtureDraft);
 await confirmation.getByRole("button",{name:"Cancel",exact:true}).click();assert.equal((await state()).publishCalls,0);
 pass("Publish intent, cancellation, refresh, OTP failure and incorrect code keep full draft; authentication requires final confirmation");
 await page.getByRole("button",{name:"Publish invitation",exact:true}).click();await confirmation.waitFor();await confirmation.getByRole("button",{name:"Publish invitation",exact:true}).dblclick();
 await page.getByText("Invitation published.",{exact:true}).waitFor();assert.equal((await state()).publishCalls,1);
 const open=page.getByRole("link",{name:"Open link",exact:true});assert.equal(await open.getAttribute("href"),"https://www.createinvite.in/i/"+"a".repeat(32));
 const pubWa=new URL(await page.getByRole("link",{name:"WhatsApp",exact:true}).getAttribute("href"));assert(pubWa.searchParams.get("text").endsWith(await open.getAttribute("href")));
 await page.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{window.__copied=text;}}}));await page.getByRole("button",{name:"Copy link",exact:true}).click();await page.getByText("Link copied.",{exact:true}).waitFor();assert.equal(await page.evaluate(()=>window.__copied),await open.getAttribute("href"));
 await page.getByLabel("Sharing language").selectOption("hi");assert(new URL(await page.getByRole("link",{name:"WhatsApp",exact:true}).getAttribute("href")).searchParams.get("text").startsWith("आप"));
 await page.getByLabel("Recipient phone (optional, country code)").fill("bad-number");assert.equal(await page.locator('a[aria-disabled="true"]').getAttribute("href"),null);await page.getByLabel("Recipient phone (optional, country code)").fill("");
 const guestContext=await browser.newContext();const guestPage=await guestContext.newPage();const guestResponse=await guestPage.goto(origin+"/i/"+"a".repeat(32));assert.equal(guestResponse.status(),200);await guestPage.getByRole("heading",{name:fixtureDraft.names,exact:true}).waitFor();assert(/noindex/.test(await guestPage.locator('meta[name="robots"]').getAttribute("content")));assert(/noindex/.test(guestResponse.headers()["x-robots-tag"]));await guestPage.getByRole("link",{name:"Get directions",exact:true}).waitFor();
 pass("Separate signed-out session opens fictional published details, directions and noindex policy");
 pass("Isolated publication succeeds once on repeated taps; canonical URL matches WhatsApp and Copy Link; optional phone validation");
 await page.goto(origin+"/");assert(await page.locator("main > section").first().getByRole("heading",{level:1}).count());await page.goto(origin+"/preview");
 // CloudSaved is intentionally memory-only. Re-publish the same active id to verify existing publication reuse.
 await page.getByRole("button",{name:"Publish invitation",exact:true}).click();await page.getByRole("dialog").getByRole("button",{name:"Publish invitation",exact:true}).click();await page.getByText("Invitation published.",{exact:true}).waitFor();
 await page.getByRole("button",{name:"Unpublish",exact:true}).click();await page.getByRole("dialog").getByRole("button",{name:"Unpublish",exact:true}).click();await page.getByText("Invitation unpublished.",{exact:true}).waitFor();assert.equal(await page.getByRole("link",{name:"Open link",exact:true}).count(),0);
 const unpublishedResponse=await guestPage.goto(origin+"/i/"+"a".repeat(32));assert.equal(unpublishedResponse.status(),404);assert.equal(await guestPage.getByRole("heading",{name:fixtureDraft.names,exact:true}).count(),0);await guestContext.close();pass("Unpublished fictional invitation returns 404 in separate signed-out session");
 pass("Signed-in homepage hero remains first and isolated unpublish removes sharing controls");
 await ctx.close();
 const fresh=await browser.newContext({...devices["Pixel 7"]});const newPage=await fresh.newPage();await state({reset:true,profileComplete:false});await newPage.goto(origin+"/preview");await newPage.getByRole("button",{name:"Publish invitation",exact:true}).click();await login(newPage,true);await newPage.getByRole("dialog",{name:"Publish invitation?",exact:true}).waitFor();assert.equal((await state()).publishCalls,0);pass("New-user profile completion returns to final publish confirmation");
 await state({failPublish:true});await newPage.getByRole("dialog").getByRole("button",{name:"Publish invitation",exact:true}).click();await newPage.getByText("Unable to publish. Check your invitation details.",{exact:true}).waitFor();assert.equal(await newPage.getByRole("link",{name:"Open link",exact:true}).count(),0);await state({failPublish:false});pass("Failed publication exposes no unverified public URL");
 await newPage.goto(origin+"/templates");await newPage.getByRole("button",{name:/^Favorite /}).first().click();await newPage.getByRole("button",{name:/^Saved templates \(1\)/}).click();await newPage.getByRole("button",{name:/^Remove favorite /}).waitFor();
 await newPage.goto(origin+"/");assert.equal(await newPage.getByRole("heading",{name:"Saved templates",exact:true}).count(),0);await newPage.goto(origin+"/templates?favorites=1");await newPage.getByRole("button",{name:/^Remove favorite /}).click();await newPage.getByText("No saved templates yet",{exact:true}).waitFor();pass("Signed-in browser favorite survives homepage and removal works");
 await newPage.evaluate(()=>localStorage.setItem("createinvite-browser-favorites-v1",JSON.stringify(["udaipur-heritage-vivah"])));await newPage.reload();await newPage.getByRole("button",{name:"Save to my account",exact:true}).click();await newPage.getByText("Browser favorites copied to your account.",{exact:true}).waitFor();await newPage.getByRole("heading",{name:"Udaipur Heritage Vivah",exact:true}).waitFor();pass("Browser favorites migrate into the signed-in account");await fresh.close();
 const ordinary=await browser.newContext();const normalPage=await ordinary.newPage();await state({reset:true,profileComplete:true});await normalPage.goto(origin+"/login");await login(normalPage);await normalPage.waitForURL(origin+"/");assert.equal((await state()).publishCalls,0);pass("Ordinary returning login goes home without publishing");await ordinary.close();
 const saver=await browser.newContext();const savePage=await saver.newPage();await state({reset:true,profileComplete:true});await savePage.goto(origin+"/preview");await savePage.getByRole("button",{name:"Save draft",exact:true}).click();await savePage.getByRole("dialog",{name:"Save your invitation",exact:true}).waitFor();await login(savePage);await savePage.getByText("Invitation saved to your account.",{exact:true}).waitFor();assert.equal((await state()).publishCalls,0);pass("Draft-save wording and save-only continuation preserved");await saver.close();
 for(const width of [320,360,375,390,414,768,1024,1440]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});const p=await context.newPage();
  await p.addInitScript(()=>{const draft={event:"wedding",templateId:"udaipur-heritage-vivah",heading:"॥ श्री गणेशाय नमः ॥",names:"Vikram & Devika",message:"Together with our families, we invite you to share in our joy and blessings.",dateTime:"18 Jan 2027",venue:"City Palace, Jaipur",rsvp:"",font:"serif",align:"center",paper:"ivory"};localStorage.setItem("createinvite-device-draft-v1",JSON.stringify({savedAt:Date.now(),draft}));localStorage.setItem("createinvite-browser-favorites-v1",JSON.stringify(["udaipur-heritage-vivah"]));});
  for(const path of ["/","/templates?event=birthday&pricing=free","/preview"]){
   await p.goto(origin+path);await p.getByRole("heading",{level:1}).waitFor();if(path==="/preview")await p.getByRole("link",{name:"Share text on WhatsApp",exact:true}).waitFor();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+2),path+" overflow @"+width);
   if(width===390||width===1440){await p.evaluate(()=>document.fonts.ready);await screenshot(p,(path==="/"?"home":path.startsWith("/templates")?"gallery":"preview")+"-"+width);
    if(path==="/preview"){await p.getByRole("button",{name:"Publish invitation",exact:true}).click();await p.getByRole("dialog",{name:"Sign in to publish",exact:true}).waitFor();await screenshot(p,"auth-"+width);await p.keyboard.press("Escape");}}
  }
  await context.close();
 }
 pass("Homepage, free gallery and preview overflow checks at all eight requested widths");
 console.log(`UX browser smoke: ${passed} groups passed. All auth, account and publication operations used fictional local fixtures.`);
} finally {await browser.close();}
