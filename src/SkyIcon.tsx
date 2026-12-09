import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Moon, Snowflake, Sun, type LucideIcon } from 'lucide-react'
import type { Sky } from './api'

const ICONS: Record<Sky, LucideIcon> = {
  clear: Sun,
  'clear-night': Moon,
  partly: CloudSun,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: Snowflake,
  storm: CloudLightning,
}

export function SkyIcon({ sky, size, strokeWidth = 1.5, className }: { sky: Sky; size: number; strokeWidth?: number; className?: string }) {
  const Icon = ICONS[sky]
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden />
}
