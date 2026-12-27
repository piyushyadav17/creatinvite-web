// Verify the production AdSense endpoints without loading ad scripts or creating impressions.
// Run: node scripts/adsense-smoke.mjs
import assert from "node:assert/strict";

const publisher = "pub-7322920995824184";
const authorized = `google.com, ${publisher}, DIRECT, f08c47fec0942fa0`;
const hosts = ["https://createinvite.in", "https://www.createinvite.in"];
const agents = ["Googlebot", "Mediapartners-Google"];

for (const host of hosts) {
  for (const agent of agents) {
    const response = await fetch(host + "/ads.txt", {
      headers: { "User-Agent": agent },
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
    assert.equal(response.status, 200, host + " ads.txt " + agent);
    assert(hosts.includes(new URL(response.url).origin), "ads.txt must remain on the site");
    assert.equal(new URL(response.url).pathname, "/ads.txt");
    assert.match(response.headers.get("content-type") || "", /^text\/plain(?:;|$)/i);
    const entries = (await response.text()).split(/\r?\n/).map(line => line.trim());
    assert(entries.includes(authorized), "Missing authorized Google publisher entry");
    console.log(host + "/ads.txt — " + agent + ": OK");
  }
}

const homepage = await fetch(hosts[1], {
  headers: { "User-Agent": "Googlebot" },
  signal: AbortSignal.timeout(20000),
});
assert.equal(homepage.status, 200);
const html = await homepage.text();
const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
assert(metaTags.some(tag =>
  /\bname=["']google-adsense-account["']/i.test(tag) &&
  tag.includes(`content="ca-${publisher}"`)
), "Missing or incorrect AdSense verification meta tag");
console.log("AdSense verification meta tag: OK");
