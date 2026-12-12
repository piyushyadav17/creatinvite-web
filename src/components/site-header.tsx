"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import AccountLink from "@/components/auth/account-link";

const GROUPS = [
  { title: "Occasions", items: [
    { id: "wedding", label: "Wedding" },
    { id: "birthday", label: "Birthday" },
    { id: "anniversary", label: "Anniversary" },
    { id: "housewarming", label: "Housewarming / Griha Pravesh" },
    { id: "baby-shower", label: "Baby Shower / Godh Bharai" },
    { id: "party", label: "Party" },
    { id: "other", label: "Other Special Events" },
  ] },
  { title: "Wedding functions & traditions", items: [
    { id: "engagement", label: "Engagement / Roka" },
    { id: "haldi", label: "Haldi" },
    { id: "mehendi", label: "Mehendi" },
    { id: "sangeet", label: "Sangeet" },
    { id: "reception", label: "Reception" },
    { id: "festival", label: "Festivals & Puja" },
  ] },
];
const LINKS = [
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/blog", label: "Guides" },
  { href: "/support", label: "Support" },
];

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="CreateInvite.in home"
      className="flex shrink-0 items-center gap-gutter-sm"
    >
      <Image
        src="/images/createinvite-icon.png"
        alt=""
        aria-hidden="true"
        width={48}
        height={48}
        className="size-12 shrink-0 object-contain"
      />
      <span className="font-headline text-headline-sm tracking-tight text-light-on-surface">
        CreateInvite<span className="text-light-tertiary">.in</span>
      </span>
    </Link>
  );
}


type AvailableEvent={id:string;label:string};
function InvitationLinks({onSelect,available}:{onSelect:()=>void;available:AvailableEvent[]|null}) {
  const groups=GROUPS.map(g=>({...g,items:g.items.filter(item=>available?.some(a=>a.id===item.id))}));
  const custom=(available||[]).filter(a=>!GROUPS.some(g=>g.items.some(i=>i.id===a.id)));
  if(custom.length)groups.push({title:"More celebrations",items:custom});
  return (
    <div className="grid min-w-0 gap-5 sm:grid-cols-2">
      {available===null&&<p className="text-sm text-light-on-surface-variant sm:col-span-2" role="status">Loading occasions…</p>}
      {groups.filter(g=>g.items.length>0).map(group => (
        <section key={group.title} className="min-w-0">
          <h2 className="mb-2 px-3 font-label text-label-sm uppercase tracking-wider text-light-tertiary">{group.title}</h2>
          <ul className="flex flex-col gap-0.5">
            {group.items.map(item => (
              <li key={item.id}>
                <Link href={item.id.startsWith("custom-") ? "/templates?event="+encodeURIComponent(item.id) : "/occasions/"+item.id} onClick={onSelect} className="flex min-h-11 items-center rounded-lg px-3 py-2 font-body text-body-md text-light-on-surface transition-colors hover:bg-gold-tint focus-visible:outline-2 focus-visible:outline-light-tertiary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link href="/templates" onClick={onSelect} className="flex min-h-11 items-center justify-between gap-2 rounded-lg border-t border-light-outline-variant px-3 pt-2 font-label text-label-md text-light-tertiary hover:underline sm:col-span-2">
        Explore all designs <ArrowRight className="size-4" aria-hidden="true"/>
      </Link>
    </div>
  );
}

export default function SiteHeader({availableEvents}:{availableEvents?:AvailableEvent[]}={}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [invitationsOpen, setInvitationsOpen] = useState(false);
  const [mobileInvitationsOpen, setMobileInvitationsOpen] = useState(false);
  const [loadedEvents,setLoadedEvents]=useState<AvailableEvent[]|null>(null);
  const available=availableEvents??loadedEvents;
  useEffect(()=>{if(availableEvents||loadedEvents||!(invitationsOpen||mobileInvitationsOpen))return;const controller=new AbortController();fetch("/api/catalog/occasions",{signal:controller.signal}).then(async r=>{if(!r.ok)throw Error("Catalog unavailable");return await r.json() as AvailableEvent[];}).then(setLoadedEvents).catch(()=>{if(!controller.signal.aborted)setLoadedEvents([]);});return ()=>controller.abort();},[availableEvents,loadedEvents,invitationsOpen,mobileInvitationsOpen]);
  const dropdown = useRef<HTMLDivElement>(null);
  const desktopTrigger = useRef<HTMLButtonElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const mobileDropdownTrigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  function closeMenus() {
    setOpen(false);
    setInvitationsOpen(false);
    setMobileInvitationsOpen(false);
  }

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!dropdown.current?.contains(event.target)) setInvitationsOpen(false);
      if (!header.current?.contains(event.target)) {
        setOpen(false);
        setMobileInvitationsOpen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (invitationsOpen) {
        setInvitationsOpen(false);
        desktopTrigger.current?.focus();
      } else if (open && mobileInvitationsOpen) {
        setMobileInvitationsOpen(false);
        mobileDropdownTrigger.current?.focus();
      } else if (open) {
        setOpen(false);
        mobileTrigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [invitationsOpen, open, mobileInvitationsOpen]);

  const navClass = (active: boolean) => cn(
    "inline-flex min-h-11 items-center gap-1 border-b-2 font-label text-label-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
    active ? "border-champagne-gold text-light-on-surface" : "border-transparent text-light-on-surface-variant hover:text-light-on-surface",
  );

  return (
    <header ref={header} className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md lg:px-gutter-xl">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-5 xl:flex xl:gap-gutter-lg">
          <Link href="/" onClick={closeMenus} className={navClass(pathname === "/")}>Home</Link>
          <div ref={dropdown} className="relative">
            <button ref={desktopTrigger} type="button" aria-expanded={invitationsOpen} aria-controls="desktop-invitations-menu" onClick={() => setInvitationsOpen(v => !v)} className={navClass(invitationsOpen || pathname?.startsWith("/occasions/") === true)}>
              Invitations <ChevronDown className={cn("size-4 transition-transform", invitationsOpen && "rotate-180")} aria-hidden="true"/>
            </button>
            {invitationsOpen && (
              <div id="desktop-invitations-menu" className="absolute left-0 top-full mt-3 w-[min(34rem,calc(100vw-2rem))] max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border border-champagne-gold/50 bg-light-surface-container-lowest p-4 shadow-xl">
                <InvitationLinks onSelect={closeMenus} available={available}/>
              </div>
            )}
          </div>
          {LINKS.map(link => <Link key={link.href} href={link.href} onClick={closeMenus} className={navClass(pathname === link.href)}>{link.label}</Link>)}
        </nav>

        <div className="hidden shrink-0 items-center gap-gutter-md xl:flex">
          <AccountLink onClick={closeMenus} className="px-gutter-sm py-2 font-label text-label-md text-light-on-surface transition-colors hover:text-light-tertiary"/>
          <Link href="/create" onClick={closeMenus} className="inline-flex min-h-11 items-center justify-center rounded-full bg-light-primary px-gutter-lg py-2.5 font-label text-label-md text-light-on-primary transition-colors hover:bg-light-primary-container">
            Create Invitation
          </Link>
        </div>

        <button ref={mobileTrigger} type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-site-menu" onClick={() => { setOpen(v => !v); setMobileInvitationsOpen(false); setInvitationsOpen(false); }} className="inline-flex size-11 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface xl:hidden">
          {open ? <X className="size-5" aria-hidden="true"/> : <Menu className="size-5" aria-hidden="true"/>}
        </button>
      </div>

      {open && (
        <nav id="mobile-site-menu" aria-label="Mobile navigation" className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-lg xl:hidden">
          <div className="flex flex-col gap-2">
            <Link href="/" onClick={closeMenus} className="flex min-h-11 items-center font-label text-label-lg">Home</Link>
            <button ref={mobileDropdownTrigger} type="button" aria-expanded={mobileInvitationsOpen} aria-controls="mobile-invitations-menu" onClick={() => setMobileInvitationsOpen(v => !v)} className="flex min-h-11 items-center justify-between rounded-lg font-label text-label-lg text-light-on-surface">
              Invitations <ChevronDown className={cn("size-5 transition-transform", mobileInvitationsOpen && "rotate-180")} aria-hidden="true"/>
            </button>
            {mobileInvitationsOpen && <div id="mobile-invitations-menu" className="rounded-xl border border-light-outline-variant bg-light-surface p-2"><InvitationLinks onSelect={closeMenus} available={available}/></div>}
            {LINKS.map(link => <Link key={link.href} href={link.href} onClick={closeMenus} className="flex min-h-11 items-center font-label text-label-lg text-light-on-surface">{link.label}</Link>)}
            <Link href="/dashboard" onClick={closeMenus} className="flex min-h-11 items-center font-label text-label-lg">My Invitations</Link>
            <Link href="/demo" onClick={closeMenus} className="flex min-h-11 items-center font-label text-label-lg">Live Demo</Link>
            <Link href="/resume" onClick={closeMenus} className="flex min-h-11 items-center font-label text-label-lg">Resume invitation</Link>
            <div className="mt-2 flex items-center gap-gutter-md border-t border-light-outline-variant pt-gutter-md">
              <AccountLink onClick={closeMenus} className="font-label text-label-lg text-light-on-surface"/>
              <Link href="/create" onClick={closeMenus} className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-light-primary px-gutter-md py-2.5 text-center font-label text-label-md text-light-on-primary">Create Invitation</Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
