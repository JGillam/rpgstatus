// Paper-sheet damage track (D30): one box per point of max, filled left to right for
// each point TAKEN. Display only — the stored value stays "remaining" (wounds/shock),
// and callers convert: taken = max − remaining. Boxes come in groups of 5 so a max
// reads without counting; rows wrap only between groups.

import { cn } from '@/lib/utils';

const GROUP = 5;

const SIZES = {
  /** Party rows on the player screen — display only. */
  sm: { box: 'size-[7px] rounded-[1px]', group: 'gap-[2px]', track: 'gap-x-1 gap-y-[3px]' },
  /** GM console party cards. */
  md: { box: 'size-[13px] rounded-[2px]', group: 'gap-[3px]', track: 'gap-x-[7px] gap-y-1' },
  /** The player's own character — thumb-sized. */
  lg: { box: 'size-[22px] rounded-[3px]', group: 'gap-1', track: 'gap-x-2.5 gap-y-1.5' },
} as const;

export interface BoxTrackProps {
  max: number;
  taken: number;
  /** Fill colour for taken boxes, e.g. var(--color-wounds). */
  color: string;
  size: keyof typeof SIZES;
  /** Track name for accessible labels, e.g. "Wounds". */
  label: string;
  /**
   * Makes boxes tappable: tapping box N marks N taken; tapping the last taken box
   * steps back one. Omit for a display-only track.
   */
  onSetTaken?: (taken: number) => void;
}

export function BoxTrack({ max, taken, color, size, label, onSetTaken }: BoxTrackProps) {
  const s = SIZES[size];
  const filled = Math.max(0, Math.min(taken, max));
  const groups: number[][] = [];
  for (let g = 0; g < max; g += GROUP) {
    groups.push(Array.from({ length: Math.min(GROUP, max - g) }, (_, k) => g + k + 1));
  }

  const boxStyle = (n: number) =>
    n <= filled
      ? { background: color, borderColor: 'transparent', boxShadow: `0 0 6px color-mix(in srgb, ${color} 35%, transparent)` }
      : undefined;
  const boxClass = cn('shrink-0 border border-strong bg-track', s.box);

  return (
    <div
      className={cn('flex flex-wrap', s.track)}
      {...(onSetTaken
        ? { role: 'group', 'aria-label': `${label}: ${filled} of ${max} taken` }
        : { role: 'img', 'aria-label': `${label}: ${filled} of ${max} taken` })}
    >
      {groups.map((grp) => (
        <div key={grp[0]} className={cn('flex', s.group)}>
          {grp.map((n) =>
            onSetTaken ? (
              <button
                key={n}
                type="button"
                aria-label={`${label} ${n}`}
                aria-pressed={n <= filled}
                onClick={() => onSetTaken(filled === n ? n - 1 : n)}
                className={cn(boxClass, 'cursor-pointer p-0 transition-colors hover:border-emphasis')}
                style={boxStyle(n)}
              />
            ) : (
              <span key={n} aria-hidden className={boxClass} style={boxStyle(n)} />
            ),
          )}
        </div>
      ))}
    </div>
  );
}
