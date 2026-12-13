import type { LucideIcon } from 'lucide-react';
import {
  Clapperboard,
  Drama,
  Mic,
  Music,
  Sparkles,
  Trophy,
  Users
} from 'lucide-react';
import type { EventCategory } from '../types';

const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  all: Sparkles,
  concert: Music,
  conference: Mic,
  sports: Trophy,
  theatre: Drama,
  cinema: Clapperboard,
  social: Users
};

export function getCategoryIcon(category: EventCategory | 'all'): LucideIcon {
  const key = category.toLowerCase();
  return CATEGORY_ICON_MAP[key] ?? Sparkles;
}

export function CategoryIcon({
  category,
  className = 'w-3.5 h-3.5'
}: {
  category: EventCategory | 'all';
  className?: string;
}) {
  const Icon = getCategoryIcon(category);
  return <Icon className={className} aria-hidden="true" />;
}
