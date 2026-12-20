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
let allowRegion = true;
const adRequests = [];
const events = [];
await context.route("**/*", async route => {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin === origin && url.pathname === "/api/ad-eligibility") {
    return route.fulfill({ json: { allowed: allowRegion } });
  }
  if (url.hostname === "pagead2.googlesyndication.com" && url.pathname === "/pagead/js/adsbygoogle.js") {
    adRequests.push([request.frame().url(), url.searchParams.get("client")]);
    return route.fulfill({ contentType: "application/javascript", body: "/* AdSense test stub */" });
  }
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
  await page.goto(origin+"/occasions/wedding"+campaign);
  const banner = page.getByRole("form", { name: "Optional cookies" });
  const save = banner.getByRole("button", { name: "Save choice", exact: true });
  const cookies = banner.getByRole("checkbox", { name: /analytics and personalized ads/i });
  await save.waitFor();
  assert.equal(await banner.getByRole("checkbox").count(), 1);
  assert(!await cookies.isChecked());
  assert.equal(loads, 0);
  await cookies.check();
  await banner.getByRole("button", { name: "Reject all" }).click();
  await page.goto(origin+"/privacy");
  await page.getByRole("button", { name: "Allow Google Analytics" }).waitFor();
  await page.getByRole("button", { name: "Allow advertising" }).waitFor();
  assert.equal(loads, 0);
  await page.evaluate(()=>localStorage.clear());
  await page.goto(origin+"/occasions/wedding"+campaign);
  await cookies.check();
  await save.click();
  await verify("page_view");
  assert.equal(actions("page_view")[0][2].campaign_name, "roka_guide");
  assert.equal(actions("page_view")[0][2].page_location, origin+"/occasions/wedding");
  assert.equal(events.filter(([cmd])=>cmd==="config").length,1);
  assert.equal(events.find(([cmd])=>cmd==="config")[2].send_page_view,false);
  assert.equal(await page.frames().find(f=>f.url().endsWith("/measurement.html")).evaluate(()=>document.referrer),"");
  await page.evaluate(()=>{
    const support = document.querySelector("a[data-support-action]");
    support.addEventListener("click",e=>e.preventDefault(),{once:true});
    support.click();
  });
  await verify("contact_support");
  await page.locator('main a[href="/templates/royal-baraat"]').first().click();
  await verify("view_template");
  assert.equal(actions("page_view").length,2);
  assert.equal(loads,1);
  await page.getByLabel("Bride",{exact:true}).fill("Fictional");
  await verify("select_template");
  await page.waitForURL("**/templates/royal-baraat");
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
  await page.getByRole("button",{name:"Disable advertising"}).waitFor();
  await page.getByRole("button",{name:"Disable Google Analytics"}).click();
  await page.locator('iframe[src="/measurement.html"]').waitFor({state:"detached"});
  const before = loads;
  await page.evaluate(()=>sessionStorage.clear());
  await page.goto(origin+"/templates/royal-baraat");
  await page.getByLabel("Bride",{exact:true}).fill("Fictional");
  await page.waitForURL("**/templates/royal-baraat");
  assert.equal(loads, before);
  assert.equal(actions("select_template").length,1);
  assert.equal(adRequests.length, 0);
  const adResponse = page.waitForResponse(r => r.url().startsWith("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?"));
  await page.goto(origin+"/");
  await adResponse;
  await page.waitForSelector("head script#createinvite-adsense", { state: "attached" });
  assert.deepEqual(adRequests, [[origin+"/","ca-pub-7322920995824184"]]);
  assert.equal(loads, before, "Advertising choice must not enable analytics");
  await page.locator('a[href="/privacy"]').first().click();
  await page.getByRole("button",{name:"Disable advertising"}).waitFor();
  assert.equal(await page.locator("#createinvite-adsense").count(), 0);
  for (const path of ["/templates/royal-baraat", "/?private=1", "/#rsvp=secret", "/preview"]) {
    await page.goto(origin+path);
    await page.waitForLoadState("networkidle");
    assert.equal(adRequests.length, 1, path);
  }
  allowRegion = false;
  await page.goto(origin+"/");
  await page.waitForLoadState("networkidle");
  assert.equal(adRequests.length, 1, "No ads without region approval");
  allowRegion = true;
  await page.goto(origin+"/privacy");
  await page.getByRole("button",{name:"Disable advertising"}).click();
  await page.getByRole("button",{name:"Allow advertising"}).waitFor();
  await page.goto(origin+"/");
  await page.waitForLoadState("networkidle");
  assert.equal(adRequests.length, 1, "Advertising withdrawal must persist");
  console.log("Single cookie choice, independent preferences, route guards, region check and withdrawal passed");
  console.log("Consent, withdrawal, SPA views, campaigns, private outcomes and sensitive URL exclusion passed with a local tag stub");
} finally {
  await context.setOffline(true);
  await context.unrouteAll({ behavior: "wait" });
  await browser.close();
}
