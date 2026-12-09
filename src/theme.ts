import type { DayTrack, Level } from '@/model/types';

export const theme = {
  bg: '#101614',
  card: '#1A2420',
  text: '#E7EDE9',
  muted: '#93A39A',
  accent: '#7EAEA4',
  line: '#2A3833',
  danger: '#C47C6A',
  /** Cool sage — Day A */
  dayA: '#6FA8A3',
  dayASoft: 'rgba(111, 168, 163, 0.14)',
  /** Warm clay — Day B */
  dayB: '#A89472',
  dayBSoft: 'rgba(168, 148, 114, 0.14)',
  level: {
    beginner: '#7EAEA4',
    beginnerSoft: 'rgba(126, 174, 164, 0.16)',
    intermediate: '#7E9BB5',
    intermediateSoft: 'rgba(126, 155, 181, 0.16)',
    advanced: '#B08F7A',
    advancedSoft: 'rgba(176, 143, 122, 0.16)',
  },
};

export function dayColor(track: DayTrack): string {
  return track === 'a' ? theme.dayA : theme.dayB;
}

export function daySoft(track: DayTrack): string {
  return track === 'a' ? theme.dayASoft : theme.dayBSoft;
}

export function levelColor(level: Level): string {
  return theme.level[level];
}

export function levelSoft(level: Level): string {
  if (level === 'beginner') return theme.level.beginnerSoft;
  if (level === 'intermediate') return theme.level.intermediateSoft;
  return theme.level.advancedSoft;
}
