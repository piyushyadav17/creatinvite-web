// Exercise the production host guard against the local build. Intercept every request.
// No traffic is sent to the real site, analytics services or external destinations.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const browser = await chromium.launch({
  headless: true, executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  args: JSON.parse(process.env.PLAYWRIGHT_ARGS || "[]"),
});
const origin = "https://www.createinvite.in";
const local = "http://127.0.0.1:3000";
const context = await browser.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: "block" });
let loads = 0;
const events = [];
await context.route("**/*", async route => {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin === origin && !url.pathname.startsWith("/_vercel/")) {
    const response = await route.fetch({ url: local + url.pathname + url.search, headers: { ...request.headers(), origin: local }, maxRedirects: 0 });
    return route.fulfill({ response });
  }
  if (url.hostname === "www.googletagmanager.com" && url.pathname === "/gtag/js") {
    loads++;
    assert.equal(request.frame().url(), origin + "/measurement.html");
    assert(!request.headers().referer);
    return route.fulfill({ contentType: "application/javascript", body: `
      const record = (entry) => console.log("fixture-analytics", JSON.stringify([...entry]));
      dataLayer.forEach(record);
      dataLayer.push = entry => record(entry);
    ` });
  }
  return route.abort();
});
const page = await context.newPage();
page.setDefaultTimeout(8000);
page.on("console", msg => {
  if (msg.text().startsWith("fixture-analytics ")) events.push(JSON.parse(msg.text().slice(18)));
});
const actions = name => events.filter(([cmd, action]) => cmd === "event" && action === name);
const verify = async name => {
  for (let i=0; i<50 && !actions(name).length; ++i) await new Promise(r=>setTimeout(r,60));
  assert.equal(actions(name).length, 1, name+" should fire once");
};
try {
  const campaign = "?utm_source=pinterest&utm_medium=organic_social&utm_campaign=roka_guide&utm_content=floral_pin";
  await page.goto(origin+"/occasions/engagement"+campaign);
  const accept = page.getByRole("button", { name: "Accept cookies" });
  await accept.waitFor();
  assert.equal(loads, 0);
  await page.getByRole("button", { name: "Reject cookies" }).click();
  await page.goto(origin+"/privacy");
  await page.getByRole("button", { name: "Allow Google Analytics" }).waitFor();
  assert.equal(loads, 0);
  await page.evaluate(()=>localStorage.clear());
  await page.goto(origin+"/occasions/engagement"+campaign);
  await accept.click();
  await verify("page_view");
  assert.equal(actions("page_view")[0][2].campaign_name, "roka_guide");
  assert.equal(actions("page_view")[0][2].page_location, origin+"/occasions/engagement");
  assert.equal(events.filter(([cmd])=>cmd==="config").length,1);
  assert.equal(events.find(([cmd])=>cmd==="config")[2].send_page_view,false);
  assert.equal(await page.frames().find(f=>f.url().endsWith("/measurement.html")).evaluate(()=>document.referrer),"");
  await page.evaluate(()=>{
    const support = document.querySelector("a[data-support-action]");
    support.addEventListener("click",e=>e.preventDefault(),{once:true});
    support.click();
  });
  await verify("contact_support");
  await page.locator('main a[href="/templates/blush-rose-engagement"]').first().click();
  await verify("view_template");
  assert.equal(actions("page_view").length,2);
  assert.equal(loads,1);
  await page.getByRole("link",{name:"Use design",exact:true}).first().click();
  await verify("select_template");
  await page.waitForURL("**/create/details?**");
  assert.equal(actions("page_view").length,2);
  await page.goto(origin+"/templates?utm_source=fictional-private-value");
  await page.getByRole("searchbox").waitFor();
  await page.goto(origin+"/preview?test=fictional-private-value#rsvp=fictional-private-token");
  await page.getByRole("link",{name:"Share text on WhatsApp"}).waitFor();
  assert.equal(loads,1);
  await page.evaluate(()=>{
    const link = document.querySelector('a[href^="https://wa.me/"]');
    link.addEventListener("click",e=>e.preventDefault(),{once:true});
    link.click();
  });
  await verify("share_whatsapp");
  assert.equal(actions("page_view").length,2);
  assert.equal(actions("share_whatsapp")[0][2].page_location,origin+"/");
  assert(!/fictional-private|utm_|rsvp=|wa\.me|\/preview|\/create\//.test(JSON.stringify(events)));
  await page.goto(origin+"/privacy");
  await page.getByRole("button",{name:"Disable Google Analytics"}).click();
  await page.locator('iframe[src="/measurement.html"]').waitFor({state:"detached"});
  const before = loads;
  await page.evaluate(()=>sessionStorage.clear());
  await page.goto(origin+"/templates/blush-rose-engagement");
  await page.getByRole("link",{name:"Use design",exact:true}).first().click();
  await page.waitForURL("**/create/details?**");
  assert.equal(loads, before);
  assert.equal(actions("select_template").length,1);
  console.log("Consent, withdrawal, SPA views, campaigns, private outcomes and sensitive URL exclusion passed with a local tag stub");
} finally {
  await context.setOffline(true);
  await context.unrouteAll({ behavior: "wait" });
  await browser.close();
}
