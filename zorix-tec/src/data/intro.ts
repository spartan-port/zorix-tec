/** Scroll-scrubbed construction intro. Frames come from source-assets/intro-construction.mp4 (see scripts/extract-intro-frames.sh). */
export const intro = {
  frameCount: 96,
  frameUrl: (i: number) => `/assets/intro/frames/f_${String(i + 1).padStart(4, '0')}.webp`,
  /** Scroll distance of the intro, in screen heights. Longer = slower construction. */
  scrollScreens: 5.2,
  captions: [
    'It starts as an empty plot.',
    'Floor by floor, it rises.',
    'Then you can walk inside.',
  ],
};
