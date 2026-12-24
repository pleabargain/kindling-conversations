import {
  ArrowUpRight,
  BookOpen,
  Brain,
  Briefcase,
  Coins,
  Compass,
  Dices,
  Eye,
  Fingerprint,
  Flame,
  FlaskConical,
  HeartHandshake,
  Hourglass,
  Landmark,
  Laugh,
  Layers,
  MessageCircle,
  Palette,
  Rocket,
  Scale,
  Shuffle,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react';
import type { IconName } from '../data/taxonomy';

const icons: Record<IconName, LucideIcon> = {
  message: MessageCircle,
  coins: Coins,
  flame: Flame,
  hourglass: Hourglass,
  landmark: Landmark,
  compass: Compass,
  fingerprint: Fingerprint,
  palette: Palette,
  hearts: HeartHandshake,
  flask: FlaskConical,
  briefcase: Briefcase,
  dice: Dices,
  laugh: Laugh,
  book: BookOpen,
  scale: Scale,
  brain: Brain,
  rocket: Rocket,
  eye: Eye,
  layers: Layers,
  shuffle: Shuffle,
  arrowUpRight: ArrowUpRight,
};

interface IconProps extends LucideProps {
  name: IconName;
}

export function Icon({ name, ...props }: IconProps) {
  const Component = icons[name];
  return <Component aria-hidden="true" focusable="false" {...props} />;
}
