#!/bin/sh
# Turns a 5-10 second clip into the frames that the scroll hero plays. Needs ffmpeg.
# Usage: scripts/hero-frames.sh clip.mp4
# Keep the frame counts in step with SETS in src/components/HeroScroll.tsx.
set -e
clip="$1"
[ -f "$clip" ] || { echo "usage: $0 clip.mp4"; exit 1; }
seconds=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$clip")
make_set() { # folder, frames, width, quality
  mkdir -p "public/hero/$1"
  rm -f "public/hero/$1"/*.webp
  ffmpeg -v error -y -i "$clip" -vf "fps=$2/$seconds,tpad=stop_mode=clone:stop=2,scale=$3:-2" -frames:v "$2" -start_number 0 \
    -c:v libwebp -quality "$4" "public/hero/$1/%03d.webp"
}
make_set desktop 72 800 82
make_set mobile 36 560 74
