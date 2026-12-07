import { CircleCheck, CircleMinus, Clock, Info } from "lucide-react";
import { CURRENT_FREE_FEATURES } from "@/lib/data";
import { cn } from "@/lib/utils";

type Status = "Available" | "Not launched" | "Not required" | "Coming soon";

const rows: { feature: string; statuses: Status[] }[] = [
  ...CURRENT_FREE_FEATURES.map((feature): { feature: string; statuses: Status[] } => ({
    feature, statuses: ["Available", "Not launched", "Not launched"],
  })),
  { feature: "Paid plan checkout", statuses: ["Not required", "Coming soon", "Coming soon"] },
];

const statusStyles = {
  Available: { icon: CircleCheck, className: "bg-[#e9efdf] text-[#3d5a34]" },
  "Not launched": { icon: CircleMinus, className: "bg-[#f1ede7] text-[#685f55]" },
  "Not required": { icon: Info, className: "bg-[#f1ede7] text-[#685f55]" },
  "Coming soon": { icon: Clock, className: "bg-[#faecd1] text-[#805a1d]" },
} as const;

function StatusPill({ status }: { status: Status }) {
  const { icon: Icon, className } = statusStyles[status];
  return (
    <span className={cn("inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 font-label text-xs font-semibold sm:px-3", className)}>
      <Icon className="size-4 shrink-0" aria-hidden="true" />{status}
    </span>
  );
}

export default function FeatureComparison() {
  return (
    <section aria-label="Plan comparison" className="relative mx-auto mt-8 w-full min-w-0 max-w-7xl">
      <div className="mb-6 text-center">
        <h2 className="font-headline text-headline-lg-mobile text-[#292c25] md:text-headline-lg">Compare plan availability</h2>
        <div aria-hidden="true" className="mt-3 flex items-center justify-center gap-2.5">
          <span className="h-px w-12 bg-linear-to-r from-transparent to-champagne-gold sm:w-20" />
          <span className="size-2 rotate-45 bg-champagne-gold" />
          <span className="h-px w-12 bg-linear-to-l from-transparent to-champagne-gold sm:w-20" />
        </div>
      </div>
      <p className="mb-2 text-right font-body text-xs text-light-on-surface-variant md:hidden">Swipe to compare all plans →</p>
      <div tabIndex={0} role="region" aria-label="Scrollable pricing comparison" className="overflow-x-auto rounded-2xl border border-[#e2d4bd] bg-[#fffdf9] shadow-[0_12px_30px_-20px_rgba(76,55,29,0.35)] focus-visible:outline-offset-2">
        <table data-plan-comparison className="w-full min-w-[680px] border-collapse text-left font-body text-body-md">
          <thead className="bg-[#f4ead9]">
            <tr>
              {["Feature", "Free today", "Personal", "Premium"].map((heading, index) => (
                <th key={heading} scope="col" className={cn("px-4 py-4 font-headline text-lg font-semibold text-[#343c2c] sm:px-5", index === 0 ? "w-[43%]" : "w-[19%] text-center")}>{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ feature, statuses }) => (
              <tr key={feature} className="border-t border-[#e8dfd0]">
                <th scope="row" className="px-4 py-3.5 font-normal text-[#34352d] sm:px-5">{feature}</th>
                {statuses.map((status, index) => (
                  <td key={index} className={cn("px-2 py-3 text-center sm:px-3", index === 0 && "bg-[#f5f7ef]/70")}><StatusPill status={status} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mx-auto mt-4 max-w-3xl text-center font-body text-body-sm text-light-on-surface-variant">Paid plans and final entitlements are not yet available. Current features remain accessible as before.</p>
    </section>
  );
}
