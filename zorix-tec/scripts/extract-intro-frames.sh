#!/bin/sh
# Rebuilds the scroll-intro frames from source-assets/intro-construction.mp4 (needs ffmpeg).
# Every 2nd frame, top 20px cropped (letterbox). Update FRAME_COUNT in src/data/intro.ts if the count changes.
set -e
mkdir -p public/assets/intro/frames && rm -f public/assets/intro/frames/*
ffmpeg -y -i source-assets/intro-construction.mp4 -vf "select='not(mod(n\,2))',crop=640:340:0:20" -vsync vfr -c:v libwebp -quality 72 -an public/assets/intro/frames/f_%04d.webp
ls public/assets/intro/frames | wc -l
