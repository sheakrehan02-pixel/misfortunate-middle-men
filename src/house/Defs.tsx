/*
  Printed screens: the repeating textures (brick, slate, wallpaper, hatching)
  used across the plate. They are deliberately mechanical, like dry-transfer
  tone sheets, to play against the wobbly hand-drawn linework.
*/

import { memo } from 'react';

export const Defs = memo(function Defs() {
  return (
    <defs>
      {/* --- Building materials --- */}
      <pattern id="p-brick" width="22" height="12" patternUnits="userSpaceOnUse">
        <rect width="22" height="12" fill="var(--brick)" />
        <path
          d="M0 .5H22M0 6.5H22M5 .5V6.5M16 6.5V12"
          stroke="var(--brick-deep)"
          strokeWidth="1"
          fill="none"
        />
      </pattern>

      <pattern id="p-stone" width="30" height="18" patternUnits="userSpaceOnUse">
        <rect width="30" height="18" fill="var(--stone)" />
        <path
          d="M0 .5H30M0 9.5H30M9 .5V9.5M23 9.5V18"
          stroke="var(--stone-deep)"
          strokeWidth="1.1"
          fill="none"
        />
      </pattern>

      <pattern id="p-slate" width="14" height="10" patternUnits="userSpaceOnUse">
        <rect width="14" height="10" fill="var(--slate)" />
        <path
          d="M0 0q3.5 6 7 0q3.5 6 7 0M-7 5q3.5 6 7 0q3.5 6 7 0q3.5 6 7 0"
          stroke="var(--ink)"
          strokeWidth=".8"
          fill="none"
          opacity=".7"
        />
      </pattern>

      <pattern id="p-timber" width="9" height="40" patternUnits="userSpaceOnUse">
        <rect width="9" height="40" fill="var(--wood)" />
        <path d="M.5 0V40M5 8v9M3 27v7" stroke="var(--wood-deep)" strokeWidth=".9" fill="none" />
      </pattern>

      <pattern id="p-soil" width="64" height="64" patternUnits="userSpaceOnUse">
        <rect width="64" height="64" fill="var(--soil)" />
        <g stroke="var(--soil-deep)" strokeWidth="1.3" strokeLinecap="round" fill="none">
          <path d="M6 10h5M34 6h3M50 22h6M20 30h4M8 46h3M40 44h5M26 58h6M56 54h2" />
        </g>
        <g fill="var(--soil-fleck)">
          <circle cx="22" cy="14" r="1.3" />
          <circle cx="46" cy="10" r="1" />
          <circle cx="12" cy="28" r="1" />
          <circle cx="36" cy="30" r="1.5" />
          <circle cx="58" cy="38" r="1.1" />
          <circle cx="18" cy="50" r="1.4" />
          <circle cx="48" cy="56" r="1" />
        </g>
      </pattern>

      {/* --- Wallpapers --- */}
      <pattern id="p-pinstripe" width="11" height="11" patternUnits="userSpaceOnUse">
        <rect width="11" height="11" fill="var(--green)" />
        <path d="M3 0V11" stroke="var(--sage)" strokeWidth=".7" opacity=".55" />
      </pattern>

      <pattern id="p-candy" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="var(--pink)" />
        <rect x="5" width="4.5" height="16" fill="var(--cream)" opacity=".75" />
        <path d="M12.5 0V16" stroke="var(--pink-deep)" strokeWidth=".7" />
      </pattern>

      <pattern id="p-grid" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="var(--powder)" />
        <path d="M.5 0V14M0 .5H14" stroke="var(--cream)" strokeWidth=".8" opacity=".8" />
      </pattern>

      <pattern id="p-stars" width="34" height="34" patternUnits="userSpaceOnUse">
        <rect width="34" height="34" fill="var(--blue)" />
        <g stroke="var(--mustard)" strokeWidth=".9" strokeLinecap="round">
          <path d="M8 5v6M5 8h6" />
          <path d="M25 22v5M22.5 24.5h5" />
        </g>
        <circle cx="24" cy="7" r=".9" fill="var(--powder)" />
        <circle cx="8" cy="25" r=".9" fill="var(--powder)" />
      </pattern>

      <pattern id="p-ochre" width="40" height="22" patternUnits="userSpaceOnUse">
        <rect width="40" height="22" fill="var(--mustard)" />
        <path
          d="M0 .5H40M0 11.5H40M12 .5V11.5M31 11.5V22"
          stroke="var(--mustard-deep)"
          strokeWidth=".9"
          fill="none"
          opacity=".7"
        />
      </pattern>

      <pattern id="p-hall" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="var(--cream)" />
        <path d="M9 4l3 5l-3 5l-3-5z" fill="none" stroke="var(--pink-deep)" strokeWidth=".8" opacity=".7" />
        <circle cx="0" cy="0" r="1" fill="var(--mustard)" />
        <circle cx="18" cy="0" r="1" fill="var(--mustard)" />
        <circle cx="0" cy="18" r="1" fill="var(--mustard)" />
        <circle cx="18" cy="18" r="1" fill="var(--mustard)" />
      </pattern>

      <pattern id="p-loft" width="12" height="30" patternUnits="userSpaceOnUse">
        <rect width="12" height="30" fill="var(--paper-shade)" />
        <path d="M.5 0V30" stroke="var(--stone-deep)" strokeWidth=".8" />
      </pattern>

      {/* --- Tone sheets (transparent ground) --- */}
      <pattern id="p-hatch" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <path d="M.5 0V4.5" stroke="var(--ink)" strokeWidth=".9" />
      </pattern>

      <pattern id="p-hatch-wide" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
        <path d="M.5 0V7" stroke="var(--ink)" strokeWidth=".8" />
      </pattern>

      <pattern id="p-pegs" width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="3.5" cy="3.5" r=".8" fill="var(--pink-deep)" />
      </pattern>

      <pattern id="p-weave" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 1.5H3M3 4.5H6" stroke="var(--ink)" strokeWidth=".8" fill="none" />
      </pattern>
    </defs>
  );
});
