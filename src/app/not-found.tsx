import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
export default function NotFound(){
 return <><SiteHeader/><main className="mx-auto max-w-3xl px-gutter-md py-section-lg text-center">
  <p className="font-label text-sm uppercase tracking-widest text-light-tertiary">404 · Page not found</p>
  <h1 className="mt-4 font-display text-display-md-mobile md:text-display-md">We could not find that page.</h1>
  <p className="mt-4 text-body-lg text-light-on-surface-variant">The address may have changed, or the page may no longer be available. You can still find a design for your celebration.</p>
  <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/templates" className="inline-flex min-h-12 items-center rounded-full bg-light-primary px-6 text-light-on-primary">Browse templates</Link><Link href="/" className="inline-flex min-h-12 items-center rounded-full border px-6">Back to homepage</Link></div>
  <p className="mt-6"><Link href="/occasions/wedding" className="underline">Wedding</Link> · <Link href="/occasions/birthday" className="underline">Birthday</Link> · <Link href="/contact" className="underline">Contact support</Link></p>
 </main><SiteFooter/></>;
}
