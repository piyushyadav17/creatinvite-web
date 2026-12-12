import type { EventId } from "./data";

type Occasion = Exclude<EventId, "wedding" | `custom-${string}`>;
type Animation = [id:string, label:string, name:string, description:string, title:string, names:string, message:string, keywords:string];

const animations = {
  birthday: ["candle-wishes","Birthday","Candle Wishes","A frosted cake, flickering candles and balloons floating up through confetti.","Birthday Party","Aanya turns 5","Join us for cake, games and a whole lot of wishes!","first birthday जन्मदिन"],
  engagement: ["golden-promise","Engagement / Roka","Golden Promise","Two gold rings meet beneath a sparkling diamond and a canopy of roses.","Our Engagement","Aditi & Kabir","Be with us as we exchange rings and begin our forever.","ring ceremony रोका सगाई"],
  haldi: ["marigold-morning","Haldi","Marigold Morning","Swaying marigold strings frame a brass bowl of haldi in the morning sun.","Haldi Ceremony","Meera","Wear yellow and join us for a splash of sunshine.","हल्दी turmeric"],
  mehendi: ["henna-bloom","Mehendi","Henna Bloom","An intricate henna flower unfolds in concentric layers of emerald and gold.","Mehendi","Ishita","An afternoon of henna, music and stories in the garden.","mehndi मेहंदी"],
  sangeet: ["rhythm-night","Sangeet","Rhythm Night","Dancing notes and a pulsing sound wave light up a violet stage.","Sangeet Night","Sia & Aarav","Bring your best moves to a night of songs and dancing.","संगीत dance"],
  reception: ["palace-at-dusk","Reception","Palace at Dusk","Lights come on across a domed palace beneath a midnight sky.","Wedding Reception","Riya & Arjun","Please join us for dinner and dancing as we celebrate our marriage.","dinner रिसेप्शन"],
  anniversary: ["rose-jubilee","Anniversary","Rose Jubilee","A heart draws itself in gold as roses bloom around it.","25th Anniversary","Neha & Rahul","Celebrate twenty-five years of love and laughter with us.","silver golden सालगिरह"],
  "baby-shower": ["little-moon","Baby Shower","Little Moon","A crescent moon rocks above drifting clouds and hanging stars.","Baby Shower","Mira & Rohan","Please join us to welcome our little one with love and blessings.","godh bharai गोद भराई"],
  housewarming: ["welcome-home","Housewarming","Welcome Home","A little house rises among the trees and a warm glow fills its windows.","Griha Pravesh","The Gupta Family","Bless our new home with your presence. Lunch follows the puja.","गृह प्रवेश house warming"],
  festival: ["diya-lights","Festival & Puja","Diya Lights","A trio of hand-painted diyas glows beneath strings of golden lights.","Diwali Puja","The Verma Family","Join us for aarti, sweets and an evening of light.","पूजा दिवाली festival"],
  party: ["mirror-ball","Party","Mirror Ball","A spinning disco ball casts moving beams across a midnight dance floor.","Party Night","The Midnight Club","Dress to sparkle. Meet us on the dance floor!","cocktail डांस"],
  other: ["sealed-with-love","Other Special Event","Sealed with Love","A wax-sealed envelope opens to reveal your own celebration.","A Special Day","Anika","Join us for a special gathering with our favourite people.","graduation naming ceremony custom"],
} satisfies Record<Occasion,Animation>;

export type MotionDesign = {
  id:string; event:EventId; label:string; clip:string; name:string; audio:string;
  description:string; alt:string; poster:string; duration:number; keywords:string;
  sample?:{ title:string; names:string; message:string; family:string };
};

export const motionDesigns:MotionDesign[] = [
  {
    id:"royal-baraat", event:"wedding", label:"Wedding", clip:"baraat", name:"Royal Baraat", audio:"Music",
    description:"A wedding procession with music, a two-day ceremony schedule and a venue QR code.",
    alt:"Royal Baraat wedding video invitation with a couple, dhol players and a red mandap",
    poster:"/images/invite/motion/baraat.jpg", duration:35, keywords:"शादी विवाह",
  },
  {
    id:"ivory-garden", event:"wedding", label:"Wedding", clip:"garden", name:"Ivory Garden", audio:"Silent",
    description:"Palace doors open onto a garden pavilion. A floral monogram reveals your initials.",
    alt:"Ivory Garden wedding video invitation with a couple under a garden pavilion",
    poster:"/images/invite/motion/garden.jpg", duration:35, keywords:"शादी विवाह",
  },
  ...Object.entries(animations).map(([event,[id,label,name,description,title,names,message,keywords]])=>({
    id,event:event as Occasion,label,clip:event,name,description,keywords,
    audio:"Add music",duration:24,poster:"/images/invite/motion/"+event+".jpg",
    alt:name+" animated "+label.toLowerCase()+" invitation. "+description,
    sample:{title,names,message,family:"Family & friends"},
  })),
];

export const motionById = (id:string) => motionDesigns.find(design=>design.id===id);

export const motionOccasions = Array.from(
  new Map(motionDesigns.map(({event,label})=>[event,{id:event,label}])).values()
);
