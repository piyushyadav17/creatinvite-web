import Link from "next/link";
import { ArrowRight, Cake, Diamond, Flower2, Heart, House, PartyPopper, Baby, Sun } from "lucide-react";

const OCCASIONS = [
  { id: "wedding", title: "Wedding", hindi: "विवाह", icon: Heart, tone: "bg-blush-tint" },
  { id: "birthday", title: "Birthday", hindi: "जन्मदिन", icon: Cake, tone: "bg-gold-tint" },
  { id: "engagement", title: "Engagement", hindi: "सगाई", icon: Diamond, tone: "bg-sage-tint" },
  { id: "haldi", title: "Haldi", hindi: "हल्दी", icon: Sun, tone: "bg-gold-tint" },
  { id: "mehendi", title: "Mehendi", hindi: "मेहंदी", icon: Flower2, tone: "bg-sage-tint" },
  { id: "housewarming", title: "Housewarming", hindi: "गृह प्रवेश", icon: House, tone: "bg-gold-tint" },
  { id: "baby-shower", title: "Baby Shower", hindi: "गोद भराई", icon: Baby, tone: "bg-blush-tint" },
  { id: "anniversary", title: "Anniversary", hindi: "सालगिरह", icon: PartyPopper, tone: "bg-sage-tint" },
];

export default function EventGrid() {
  return (
    <section id="categories" className="bg-light-primary py-12 text-light-on-primary lg:py-20">
      <div className="mx-auto max-w-7xl px-gutter-md lg:px-gutter-xl">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-display-md-mobile lg:text-display-md">What are you celebrating?</h2>
          <p className="mt-3 font-body text-body-md text-light-on-primary-container">Choose your occasion to find the right invitation design.</p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-5">
          {OCCASIONS.map(({ id, title, hindi, icon: Icon, tone }) => (
            <li key={id} className="min-w-0">
              <Link href={`/templates?event=${id}`} className="group flex h-full min-h-36 flex-col items-center justify-center gap-2 rounded-xl border border-champagne-gold/40 bg-light-surface-container-lowest p-3 text-center text-light-on-surface transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold sm:p-5">
                <span className={`flex size-11 items-center justify-center rounded-full text-light-primary ${tone}`}><Icon className="size-5" aria-hidden="true" /></span>
                <h3 className="font-label text-label-lg">{title}</h3>
                <span lang="hi" className="font-devanagari-serif text-body-sm text-light-on-surface-variant">{hindi}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 text-center">
          <Link href="/templates" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-champagne-gold px-6 font-label text-label-md text-light-on-primary hover:bg-light-primary-container">View all occasions <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
