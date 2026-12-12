export const motionDesigns = [
  {
    id: "royal-baraat", clip: "baraat", name: "Royal Baraat", audio: "Music",
    description: "A wedding procession with music, a two-day ceremony schedule and a venue QR code.",
    alt: "Royal Baraat wedding video invitation with a couple, dhol players and a red mandap",
    poster: "/images/invite/motion/baraat.jpg",
  },
  {
    id: "ivory-garden", clip: "garden", name: "Ivory Garden", audio: "Silent",
    description: "Palace doors open onto a garden pavilion. A floral monogram reveals your initials.",
    alt: "Ivory Garden wedding video invitation with a couple under a garden pavilion",
    poster: "/images/invite/motion/garden.jpg",
  },
] as const;

export type MotionDesign = (typeof motionDesigns)[number];
export const motionById = (id: string) => motionDesigns.find(design => design.id === id);
