import {
  Baby,
  Cake,
  CalendarPlus,
  Crown,
  Download,
  Flower2,
  Gem,
  Globe,
  Heart,
  Home,
  Languages,
  type LucideProps,
  MessageCircle,
  Music,
  PartyPopper,
  PenLine,
  Save,
  Smartphone,
  Sparkles,
  Sun,
  Users,
  Wand2,
  Wine,
  Flame,
} from "lucide-react";

const ICONS = {
  heart: Heart,
  gem: Gem,
  sun: Sun,
  flower: Flower2,
  music: Music,
  wine: Wine,
  cake: Cake,
  sparkles: Sparkles,
  baby: Baby,
  home: Home,
  party: PartyPopper,
  lamp: Flame,
  calendar: CalendarPlus,
  pen: PenLine,
  crown: Crown,
  phone: Smartphone,
  download: Download,
  message: MessageCircle,
  globe: Globe,
  save: Save,
  wand: Wand2,
  users: Users,
  translate: Languages,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, ...props }: { name: string } & LucideProps) {
  const Component = ICONS[name as IconName] ?? Sparkles;
  return <Component aria-hidden="true" {...props} />;
}
