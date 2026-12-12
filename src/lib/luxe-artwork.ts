// Art direction is independent of the original template theme. IDs are stable.
type LuxeSpec = {family:string;palette:string;dark:boolean;description:string;photoFirst:boolean;layout:"editorial"|"photo"|"classic"};
const DESIGNS: Record<string,LuxeSpec> = {
 "udaipur-heritage-vivah": {
  "family": "palace",
  "palette": "ruby",
  "dark": true,
  "description": "Layered palace architecture with carved arch, domes and ornamental garden",
  "photoFirst": false,
  "layout": "classic"
 },
 "sage-botanical-vows": {
  "family": "garden",
  "palette": "sage",
  "dark": false,
  "description": "Botanical garden with climbing foliage and layered flowers",
  "photoFirst": false,
  "layout": "classic"
 },
 "blush-rose-engagement": {
  "family": "rings",
  "palette": "rose",
  "dark": false,
  "description": "Interlocking rings framed by floral branches",
  "photoFirst": false,
  "layout": "classic"
 },
 "marigold-haldi-morning": {
  "family": "marigold",
  "palette": "saffron",
  "dark": false,
  "description": "Marigold canopy, hanging garlands and ceremonial vessels",
  "photoFirst": false,
  "layout": "classic"
 },
 "ivory-milestone-soiree": {
  "family": "editorial",
  "palette": "sand",
  "dark": false,
  "description": "Asymmetric editorial stationery with elegant geometric accents",
  "photoFirst": false,
  "layout": "editorial"
 },
 "griha-pravesh-blessing": {
  "family": "doorway",
  "palette": "pearl",
  "dark": false,
  "description": "Traditional arched doorway, toran and ceremonial kalash",
  "photoFirst": false,
  "layout": "classic"
 },
 "sangeet-starlight-night": {
  "family": "disco",
  "palette": "midnight",
  "dark": true,
  "description": "Disco ball, light rays and shimmering stars",
  "photoFirst": false,
  "layout": "classic"
 },
 "little-cloud-godh-bharai": {
  "family": "moon",
  "palette": "sky",
  "dark": false,
  "description": "Crescent moon, fluffy clouds and soft celestial stars",
  "photoFirst": false,
  "layout": "classic"
 },
 "champagne-reception-minimal": {
  "family": "deco",
  "palette": "ink",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-royal-1": {
  "family": "mandap",
  "palette": "pearl",
  "dark": false,
  "description": "Wedding mandap with draped fabric, hanging flowers and ceremonial pillars",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-floral-2": {
  "family": "floral",
  "palette": "rose",
  "dark": false,
  "description": "Painterly garden roses and delicate botanical borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-traditional-3": {
  "family": "peacock",
  "palette": "jade",
  "dark": true,
  "description": "Ornamental peacocks and jewel-toned palace garden",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-minimal-4": {
  "family": "editorial",
  "palette": "sand",
  "dark": false,
  "description": "Asymmetric editorial stationery with elegant geometric accents",
  "photoFirst": false,
  "layout": "editorial"
 },
 "wedding-dark-5": {
  "family": "stars",
  "palette": "midnight",
  "dark": true,
  "description": "Celestial night sky, moon and fine constellation patterns",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-floral-6": {
  "family": "coast",
  "palette": "sky",
  "dark": false,
  "description": "Coastal wedding scene with palms, distant hills and sea",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-royal-7": {
  "family": "photo",
  "palette": "peach",
  "dark": false,
  "description": "Romantic editorial photo-frame design with floral stationery",
  "photoFirst": true,
  "layout": "photo"
 },
 "wedding-traditional-8": {
  "family": "palace",
  "palette": "pearl",
  "dark": false,
  "description": "Layered palace architecture with carved arch, domes and ornamental garden",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-minimal-9": {
  "family": "deco",
  "palette": "ink",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "wedding-dark-10": {
  "family": "mandap",
  "palette": "plum",
  "dark": true,
  "description": "Wedding mandap with draped fabric, hanging flowers and ceremonial pillars",
  "photoFirst": false,
  "layout": "classic"
 },
 "engagement-floral-1": {
  "family": "floral",
  "palette": "pearl",
  "dark": false,
  "description": "Painterly garden roses and delicate botanical borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "engagement-royal-2": {
  "family": "palace",
  "palette": "jade",
  "dark": true,
  "description": "Layered palace architecture with carved arch, domes and ornamental garden",
  "photoFirst": false,
  "layout": "classic"
 },
 "engagement-minimal-3": {
  "family": "photo",
  "palette": "sage",
  "dark": false,
  "description": "Romantic editorial photo-frame design with floral stationery",
  "photoFirst": true,
  "layout": "photo"
 },
 "engagement-dark-4": {
  "family": "deco",
  "palette": "midnight",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "haldi-traditional-1": {
  "family": "mandap",
  "palette": "peach",
  "dark": false,
  "description": "Wedding mandap with draped fabric, hanging flowers and ceremonial pillars",
  "photoFirst": false,
  "layout": "classic"
 },
 "haldi-floral-2": {
  "family": "marigold",
  "palette": "pearl",
  "dark": false,
  "description": "Marigold canopy, hanging garlands and ceremonial vessels",
  "photoFirst": false,
  "layout": "classic"
 },
 "haldi-royal-3": {
  "family": "palace",
  "palette": "saffron",
  "dark": false,
  "description": "Layered palace architecture with carved arch, domes and ornamental garden",
  "photoFirst": false,
  "layout": "classic"
 },
 "mehendi-traditional-1": {
  "family": "paisley",
  "palette": "jade",
  "dark": true,
  "description": "Henna-inspired paisley patterns and leafy decorative vines",
  "photoFirst": false,
  "layout": "classic"
 },
 "mehendi-floral-2": {
  "family": "garden",
  "palette": "mint",
  "dark": false,
  "description": "Botanical garden with climbing foliage and layered flowers",
  "photoFirst": false,
  "layout": "classic"
 },
 "mehendi-royal-3": {
  "family": "paisley",
  "palette": "sage",
  "dark": false,
  "description": "Henna-inspired paisley patterns and leafy decorative vines",
  "photoFirst": false,
  "layout": "classic"
 },
 "mehendi-minimal-4": {
  "family": "editorial",
  "palette": "peach",
  "dark": false,
  "description": "Asymmetric editorial stationery with elegant geometric accents",
  "photoFirst": false,
  "layout": "editorial"
 },
 "sangeet-dark-1": {
  "family": "stars",
  "palette": "cobalt",
  "dark": true,
  "description": "Celestial night sky, moon and fine constellation patterns",
  "photoFirst": false,
  "layout": "classic"
 },
 "sangeet-royal-2": {
  "family": "deco",
  "palette": "plum",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "sangeet-traditional-3": {
  "family": "music",
  "palette": "ruby",
  "dark": true,
  "description": "Musical instruments and festive stage curtains",
  "photoFirst": false,
  "layout": "classic"
 },
 "reception-minimal-1": {
  "family": "editorial",
  "palette": "sand",
  "dark": false,
  "description": "Asymmetric editorial stationery with elegant geometric accents",
  "photoFirst": false,
  "layout": "editorial"
 },
 "reception-dark-2": {
  "family": "stars",
  "palette": "midnight",
  "dark": true,
  "description": "Celestial night sky, moon and fine constellation patterns",
  "photoFirst": false,
  "layout": "classic"
 },
 "reception-royal-3": {
  "family": "palace",
  "palette": "ruby",
  "dark": true,
  "description": "Layered palace architecture with carved arch, domes and ornamental garden",
  "photoFirst": false,
  "layout": "classic"
 },
 "reception-floral-4": {
  "family": "floral",
  "palette": "rose",
  "dark": false,
  "description": "Painterly garden roses and delicate botanical borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-kids-1": {
  "family": "balloons",
  "palette": "sky",
  "dark": false,
  "description": "Pastel balloons, fluttering ribbons and celebratory bunting",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-floral-2": {
  "family": "cake",
  "palette": "rose",
  "dark": false,
  "description": "Layered celebration cake with candles and confetti",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-minimal-3": {
  "family": "confetti",
  "palette": "lilac",
  "dark": false,
  "description": "Colourful paper streamers and celebratory confetti",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-dark-4": {
  "family": "deco",
  "palette": "ink",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-kids-5": {
  "family": "safari",
  "palette": "mint",
  "dark": false,
  "description": "Illustrated jungle leaves, giraffe and elephant",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-kids-6": {
  "family": "castle",
  "palette": "rose",
  "dark": false,
  "description": "Storybook castle, clouds and twinkling stars",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-floral-7": {
  "family": "photo",
  "palette": "peach",
  "dark": false,
  "description": "Romantic editorial photo-frame design with floral stationery",
  "photoFirst": true,
  "layout": "photo"
 },
 "birthday-minimal-8": {
  "family": "stars",
  "palette": "midnight",
  "dark": true,
  "description": "Celestial night sky, moon and fine constellation patterns",
  "photoFirst": false,
  "layout": "classic"
 },
 "birthday-royal-9": {
  "family": "cake",
  "palette": "saffron",
  "dark": false,
  "description": "Layered celebration cake with candles and confetti",
  "photoFirst": false,
  "layout": "classic"
 },
 "anniversary-floral-1": {
  "family": "floral",
  "palette": "rose",
  "dark": false,
  "description": "Painterly garden roses and delicate botanical borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "anniversary-minimal-2": {
  "family": "photo",
  "palette": "pearl",
  "dark": false,
  "description": "Romantic editorial photo-frame design with floral stationery",
  "photoFirst": true,
  "layout": "photo"
 },
 "anniversary-royal-3": {
  "family": "rings",
  "palette": "jade",
  "dark": true,
  "description": "Interlocking rings framed by floral branches",
  "photoFirst": false,
  "layout": "classic"
 },
 "anniversary-dark-4": {
  "family": "deco",
  "palette": "ruby",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "baby-shower-kids-1": {
  "family": "safari",
  "palette": "mint",
  "dark": false,
  "description": "Illustrated jungle leaves, giraffe and elephant",
  "photoFirst": false,
  "layout": "classic"
 },
 "baby-shower-floral-2": {
  "family": "floral",
  "palette": "rose",
  "dark": false,
  "description": "Painterly garden roses and delicate botanical borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "baby-shower-traditional-3": {
  "family": "moon",
  "palette": "lilac",
  "dark": false,
  "description": "Crescent moon, fluffy clouds and soft celestial stars",
  "photoFirst": false,
  "layout": "classic"
 },
 "housewarming-traditional-1": {
  "family": "marigold",
  "palette": "saffron",
  "dark": false,
  "description": "Marigold canopy, hanging garlands and ceremonial vessels",
  "photoFirst": false,
  "layout": "classic"
 },
 "housewarming-royal-2": {
  "family": "doorway",
  "palette": "jade",
  "dark": true,
  "description": "Traditional arched doorway, toran and ceremonial kalash",
  "photoFirst": false,
  "layout": "classic"
 },
 "housewarming-minimal-3": {
  "family": "garden",
  "palette": "sage",
  "dark": false,
  "description": "Botanical garden with climbing foliage and layered flowers",
  "photoFirst": false,
  "layout": "classic"
 },
 "festival-traditional-1": {
  "family": "lamps",
  "palette": "ruby",
  "dark": true,
  "description": "Decorative diya lamps and festive floral rangoli",
  "photoFirst": false,
  "layout": "classic"
 },
 "festival-royal-2": {
  "family": "palace",
  "palette": "saffron",
  "dark": false,
  "description": "Layered palace architecture with carved arch, domes and ornamental garden",
  "photoFirst": false,
  "layout": "classic"
 },
 "festival-floral-3": {
  "family": "floral",
  "palette": "peach",
  "dark": false,
  "description": "Painterly garden roses and delicate botanical borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "festival-minimal-4": {
  "family": "stars",
  "palette": "cobalt",
  "dark": true,
  "description": "Celestial night sky, moon and fine constellation patterns",
  "photoFirst": false,
  "layout": "classic"
 },
 "festival-traditional-5": {
  "family": "lamps",
  "palette": "jade",
  "dark": true,
  "description": "Decorative diya lamps and festive floral rangoli",
  "photoFirst": false,
  "layout": "classic"
 },
 "party-dark-1": {
  "family": "disco",
  "palette": "plum",
  "dark": true,
  "description": "Disco ball, light rays and shimmering stars",
  "photoFirst": false,
  "layout": "classic"
 },
 "party-minimal-2": {
  "family": "deco",
  "palette": "ink",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "party-floral-3": {
  "family": "confetti",
  "palette": "peach",
  "dark": false,
  "description": "Colourful paper streamers and celebratory confetti",
  "photoFirst": false,
  "layout": "classic"
 },
 "party-kids-4": {
  "family": "balloons",
  "palette": "lilac",
  "dark": false,
  "description": "Pastel balloons, fluttering ribbons and celebratory bunting",
  "photoFirst": false,
  "layout": "classic"
 },
 "other-minimal-1": {
  "family": "editorial",
  "palette": "sand",
  "dark": false,
  "description": "Asymmetric editorial stationery with elegant geometric accents",
  "photoFirst": false,
  "layout": "editorial"
 },
 "other-floral-2": {
  "family": "floral",
  "palette": "sage",
  "dark": false,
  "description": "Painterly garden roses and delicate botanical borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "other-royal-3": {
  "family": "deco",
  "palette": "midnight",
  "dark": true,
  "description": "Art deco fan patterns and fine metallic geometric borders",
  "photoFirst": false,
  "layout": "classic"
 },
 "other-kids-4": {
  "family": "balloons",
  "palette": "sky",
  "dark": false,
  "description": "Pastel balloons, fluttering ribbons and celebratory bunting",
  "photoFirst": false,
  "layout": "classic"
 }
};
export function luxeSpec(id:string):LuxeSpec {return DESIGNS[id]??DESIGNS["udaipur-heritage-vivah"];}
export function luxeArtworkPath(id:string){return "/images/invite/luxe-v3/"+id+".svg";}
export type CoverOptions = {
 textTone?:"auto"|"ink"|"white"|"burgundy"|"forest"|"gold";
 placement?:"center"|"upper"|"lower";
 paperTint?:"none"|"ivory"|"blush"|"sage"|"gold";
 photo?:boolean;
 photoShape?:"arch"|"circle"|"rectangle";
 opening?:"none"|"doors"|"curtain"|"envelope";
 blocks?:{text:string;position:"above"|"below";size:"small"|"medium"|"large"}[];
};
