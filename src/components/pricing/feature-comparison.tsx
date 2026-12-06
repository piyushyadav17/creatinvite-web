const rows=[
 ["Choose and preview available designs","Available","Planned","Planned"],
 ["English / Hindi customization","Available","Planned","Planned"],
 ["Image and PDF exports","Available","Planned","Planned"],
 ["Cloud saving (sign-in required)","Available","Planned","Planned"],
 ["Publish link and manage RSVP (sign-in required)","Available","Planned","Planned"],
 ["Premium plan pricing and checkout","Not required","Coming soon","Coming soon"],
];
export default function FeatureComparison(){return <section aria-label="Plan comparison" className="mx-auto mt-8 w-full max-w-5xl"><h2 className="mb-4 text-center font-headline text-headline-md">Compare plan availability</h2><div className="overflow-x-auto rounded-xl border border-light-outline-variant bg-white" tabIndex={0} aria-label="Scrollable pricing comparison"><table className="w-full min-w-[560px] border-collapse text-left text-sm"><thead className="bg-gold-tint"><tr>{["Feature","Free today","Personal","Premium"].map(t=><th scope="col" key={t} className="p-3 font-label">{t}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row[0]} className="border-t border-light-outline-variant"><th scope="row" className="p-3 font-medium">{row[0]}</th>{row.slice(1).map((v,i)=><td key={i} className="p-3 text-light-on-surface-variant">{v}</td>)}</tr>)}</tbody></table></div><p className="mt-3 text-center text-sm text-light-on-surface-variant">Paid plans and final entitlements are not yet available. Current features remain accessible as before.</p></section>}
