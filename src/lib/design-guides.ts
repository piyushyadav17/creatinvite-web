import { getArticle } from "@/lib/blog-content";
import type { OccasionSlug } from "@/lib/occasion-content";
import type { Template } from "@/lib/data";

const guides: Record<OccasionSlug, string> = {
  wedding: "digital-wedding-invitation-guide",
  engagement: "engagement-invitation-wording",
  haldi: "haldi-invitation-wording",
  mehendi: "mehndi-invitation-quotes",
  sangeet: "one-invitation-for-multiple-wedding-functions",
  reception: "wedding-invitation-messages-for-whatsapp",
  birthday: "birthday-invitation-card-guide",
  anniversary: "anniversary-invitation-wording",
  "baby-shower": "what-is-rsvp",
  housewarming: "griha-pravesh-invitation-wording",
  festival: "send-invitations-on-whatsapp",
  party: "what-is-rsvp",
  other: "invitation-card-checklist",
};

export function occasionGuide(occasion: OccasionSlug) {
  return getArticle(guides[occasion]);
}

// Each example is paired with artwork suitable for its wording. Never link inactive designs.
const examples: Record<string, [string, string][]> = {
  "what-is-a-digital-invitation": [
    ["engagement-minimal-3", "A photo and a few words for the card, with directions in the accompanying message."],
  ],
  "how-to-create-a-free-digital-invitation": [
    ["birthday-kids-1", "Join us for cake and games on Sunday at 4 pm. Please reply by Friday."],
  ],
  "send-invitations-on-whatsapp": [
    ["festival-traditional-1", "Light a diya with us this Diwali. Puja begins at 6 pm and dinner follows at 7."],
    ["party-floral-3", "Dinner at ours on Saturday, 8 pm. Please let us know about dietary needs by Thursday."],
  ],
  "what-is-rsvp": [
    ["party-minimal-2", "Please reply by 8 May with the number of adults and children joining us for dinner."],
    ["baby-shower-kids-1", "Can you join us for the Godh Bharai? Please tell us by Friday so we can arrange seating."],
  ],
  "digital-wedding-invitation-guide": [
    ["wedding-traditional-8", "The baraat arrives at 5 pm. Please join us at the garden entrance to welcome the family."],
    ["wedding-dark-10", "Meet us at the mandap at 7 pm for the wedding ceremony. Dinner follows on the terrace."],
  ],
  "birthday-invitation-card-guide": [
    ["birthday-kids-5", "Our little explorer turns one! Join us for a jungle picnic at 4 pm. Cake at 5. Parents, please stay and celebrate with us."],
    ["birthday-kids-6", "Once upon a time, a little star was born. Come celebrate the first birthday chapter with stories, cake and a little magic."],
  ],
  "griha-pravesh-invitation-wording": [
    ["griha-pravesh-blessing", "गृह प्रवेश की पूजा सुबह 9 बजे से होगी। कृपया सपरिवार पधारें और दोपहर 12 बजे प्रसाद ग्रहण करें।"],
    ["housewarming-minimal-3", "Please use Gate 2 and take the lift to the fourth floor. We will meet you outside Flat 402."],
  ],
  "invitation-card-checklist": [
    ["other-kids-4", "Join us as we announce our little one’s name. The ceremony starts at 11 am, followed by lunch."],
    ["birthday-floral-7", "Add the birthday photo first. Check that the name, date and venue remain legible on a small screen."],
  ],
  "one-invitation-for-multiple-wedding-functions": [
    ["sangeet-traditional-3", "Performers, please arrive at 5 pm for a sound check. Guests are welcome from 6 pm."],
    ["wedding-floral-6", "Day two begins with a beach ceremony at 4 pm. Meet at the hotel lobby at 3:30 pm for the shuttle."],
  ],
  "digital-invitations-vs-printed-invitations": [
    ["wedding-minimal-4", "Keep the venue address on the printed card. Send an updated map and arrival note with the digital version."],
  ],
  "wedding-invitation-messages-for-whatsapp": [
    ["wedding-dark-5", "An evening under the stars awaits. Please join us on the terrace at 7 pm for our wedding."],
    ["reception-minimal-1", "Please join us for our reception at 6 pm. Dinner will be served from 8 pm in the adjoining hall."],
  ],
  "hindi-wedding-card-matter": [
    ["wedding-minimal-9", "आर्या और विवान के शुभ विवाह पर आपका सपरिवार स्वागत है। रविवार, 17 जनवरी 2027, शाम 6 बजे। गुलमोहर हॉल, जयपुर।"],
    ["wedding-royal-7", "शुभ विवाह • बारात का स्वागत शाम 5 बजे • फेरे शाम 7 बजे • प्रीतिभोज रात 8 बजे"],
  ],
  "engagement-invitation-wording": [
    ["blush-rose-engagement", "Join us for the ring exchange at 6 pm, followed by dinner with both families."],
    ["engagement-floral-1", "आप सपरिवार आर्या और विवान के रोका समारोह में सादर आमंत्रित हैं। रविवार, 17 जनवरी, दोपहर 12 बजे। समारोह के बाद भोजन रहेगा।"],
  ],
  "mehndi-invitation-quotes": [
    ["mehendi-traditional-1", "The henna artists arrive at 3 pm. Come early for your favourite design and stay for tea and music."],
  ],
  "anniversary-invitation-wording": [
    ["anniversary-royal-3", "Twenty-five years, one beautiful story. Please join us as we celebrate our parents’ silver anniversary."],
  ],
  "haldi-invitation-wording": [
    ["marigold-haldi-morning", "A little sunshine and a lot of Haldi! Join us in the courtyard at 10 am. Wear something you don’t mind getting yellow."],
  ],
};

export function guideDesigns(slug: string, active: Template[]) {
  return (examples[slug] ?? []).flatMap(([id, text]) => {
    const template = active.find(t => t.id === id);
    return template ? [{template, text}] : [];
  });
}
