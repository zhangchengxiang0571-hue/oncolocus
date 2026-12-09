import type { LucideIcon } from 'lucide-react';
import { Activity, Droplets, Heart, Shield, Sun, Wind } from 'lucide-react';
import type { BodySystem } from './cancerScreeningMeta';

export interface SystemVisualTheme {
  icon: LucideIcon;
  /** Primary clinical accent color (hex) */
  accent: string;
  /** Soft tinted background for icon badges & active pills */
  softBg: string;
  /** Subtle border tint for active states */
  softBorder: string;
  /** Readable text color on softBg */
  ink: string;
}

/**
 * Apple Health / Precision Clinical color & icon grammar for the 6 anatomical systems.
 * 100% offline — pure Lucide vector icons + curated clinical palette.
 */
export const SYSTEM_THEMES: Record<BodySystem, SystemVisualTheme> = {
  respiratory_head: {
    icon: Wind,
    accent: '#0284C7',
    softBg: '#E0F2FE',
    softBorder: '#BAE6FD',
    ink: '#0369A1',
  },
  digestive: {
    icon: Activity,
    accent: '#0D9488',
    softBg: '#CCFBF1',
    softBorder: '#99F6E4',
    ink: '#0F766E',
  },
  blood_immune: {
    icon: Droplets,
    accent: '#E11D48',
    softBg: '#FFE4E6',
    softBorder: '#FECDD3',
    ink: '#BE123C',
  },
  skin: {
    icon: Sun,
    accent: '#D97706',
    softBg: '#FEF3C7',
    softBorder: '#FDE68A',
    ink: '#B45309',
  },
  female_only: {
    icon: Heart,
    accent: '#DB2777',
    softBg: '#FCE7F3',
    softBorder: '#FBCFE8',
    ink: '#BE185D',
  },
  male_only: {
    icon: Shield,
    accent: '#4F46E5',
    softBg: '#E0E7FF',
    softBorder: '#C7D2FE',
    ink: '#4338CA',
  },
};

export function getSystemTheme(system: BodySystem | undefined): SystemVisualTheme {
  return system ? SYSTEM_THEMES[system] : SYSTEM_THEMES.respiratory_head;
}
