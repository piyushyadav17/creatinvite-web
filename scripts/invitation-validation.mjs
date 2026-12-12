import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(new URL("../src/" + specifier.slice(2) + ".ts", import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});

try {
  const { invitationSchema, invitationWriteSchema } = await import("../src/lib/invitation-schema.ts");
  const { INVITATION_LIMITS, SCHEDULE_LIMITS, EXTRA_PAGE_LIMITS } = await import("../src/lib/invitation-limits.ts");
  const base = { event:"wedding", templateId:"udaipur-heritage-vivah", heading:"शुभ विवाह", names:"Aarav & Ananya", message:"Welcome", dateTime:"18 Jan 2027", venue:"Jaipur", rsvp:"", font:"serif", align:"center", paper:"ivory" };
  assert(invitationWriteSchema.safeParse(base).success);
  assert.equal(invitationSchema.parse(base).designVersion, undefined);
  assert.equal(invitationWriteSchema.parse({...base, designVersion:2}).designVersion, 2);
  assert(!invitationSchema.safeParse({...base, designVersion:99}).success);
  const { TEMPLATES } = await import("../src/lib/data.ts");
  const { signatureArtworkPath } = await import("../src/lib/signature-artwork.ts");
  const { readFileSync } = await import("node:fs");
  const artwork = TEMPLATES.map(t => readFileSync(new URL("../public"+signatureArtworkPath(t.id), import.meta.url), "utf8"));
  assert.equal(new Set(artwork).size, TEMPLATES.length, "Dedicated artwork for every built-in");
  assert(artwork.every(svg=>svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"') && svg.endsWith("</svg>")));
  for (const [key, limit] of Object.entries(INVITATION_LIMITS)) {
    assert(invitationWriteSchema.safeParse({...base,[key]:"क".repeat(limit)}).success,key+" boundary accepted");
    const legacy={...base,[key]:"क".repeat(limit+1)};
    assert(invitationSchema.safeParse(legacy).success,key+" legacy read preserved");
    assert(!invitationWriteSchema.safeParse(legacy).success,key+" oversized write rejected");
  }
  const details={groomName:"अ".repeat(80),brideName:"आ".repeat(80)};
  assert(invitationWriteSchema.safeParse({...base,eventDetails:details}).success);
  assert(!invitationWriteSchema.safeParse({...base,eventDetails:{...details,groomName:"अ".repeat(81)}}).success);
  const schedule={name:"Haldi",dateTime:"10 AM",venue:"Jaipur",note:"Yellow"};
  for (const [key, limit] of Object.entries(SCHEDULE_LIMITS)) {
    assert(invitationWriteSchema.safeParse({...base,schedule:[{...schedule,[key]:"x".repeat(limit)}]}).success);
    assert(!invitationWriteSchema.safeParse({...base,schedule:[{...schedule,[key]:"x".repeat(limit+1)}]}).success);
  }
  const page={title:"Details",body:"Welcome",paper:"ivory"};
  for (const [key,limit] of Object.entries(EXTRA_PAGE_LIMITS)) {
    assert(invitationWriteSchema.safeParse({...base,customPages:[{...page,[key]:"x".repeat(limit)}]}).success);
    assert(!invitationWriteSchema.safeParse({...base,customPages:[{...page,[key]:"x".repeat(limit+1)}]}).success);
  }
  console.log("Invitation validation boundaries and legacy read compatibility passed");
} finally {
  hooks.deregister();
}
