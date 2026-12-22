#!/usr/bin/env bash
set -euo pipefail

# Compose ComplianceChain judge-grade silent demo video (compliancechain-demo-v2.mp4)
# 1920x1080 H.264 yuv420p 30fps, silent (no audio), 1.0x real-time, zero matte, crisp endcard.

ROOT="/home/kaoru/projects/codegeist-2026/projects/compliancechain"
VDIR="$ROOT/demo/video"
WORK="/tmp/cc-compose-v2"
LOGO="$ROOT/assets/logo-full-1120.png"
OUT="$VDIR/compliancechain-demo-v2.mp4"

rm -rf "$WORK"
mkdir -p "$WORK"

RAW1="$VDIR/raw-v2-part1.webm"
RAW2="$VDIR/raw-v2-part2.webm"

ENC=(-an -c:v libx264 -pix_fmt yuv420p -r 30 -crf 18 -preset medium -profile:v high -level 4.1 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709)

# 1. Cold open: CLSD-10 title + clean Q4 release description + child items + panel teaser (3.1s)
ffmpeg -y -ss 19.5 -t 3.1 -i "$RAW1" -vf "scale=1920:1080,fps=30,format=yuv420p" "${ENC[@]}" "$WORK/01-cold-open.mp4"

# 2. Scroll into Evidence Chain panel -> FAIL banner + all 7 flag rows -> TWG owners: JC Santos + disclaimer (4.0s)
ffmpeg -y -ss 22.6 -t 4.0 -i "$RAW1" -vf "scale=1920:1080,fps=30,format=yuv420p" "${ENC[@]}" "$WORK/02-panel-scroll.mp4"

# 3. Scroll back to header + FAIL + stale-sop/self-approval -> real click Ask Audit Agent -> Rovo opens (5.0s)
ffmpeg -y -ss 34.5 -t 5.0 -i "$RAW1" -vf "scale=1920:1080,fps=30,format=yuv420p" "${ENC[@]}" "$WORK/03-ask-agent.mp4"

# 4. Rovo prompt + Audit Readiness Agent thinking (3.0s)
ffmpeg -y -ss 50.5 -t 3.0 -i "$RAW1" -vf "scale=1920:1080,fps=30,format=yuv420p" "${ENC[@]}" "$WORK/04-rovo-thinking.mp4"

# 5. Rovo finished answer: Audit Verdict: FAIL + Summary of Flags table (8.5s)
ffmpeg -y -ss 62.5 -t 8.5 -i "$RAW1" -vf "scale=1920:1080,fps=30,format=yuv420p" "${ENC[@]}" "$WORK/05-rovo-verdict.mp4"

# 6. Clean cut to CLSD-14 genuine green Release gate: PASS + TWG: reachable + TWG owners: JC Santos (5.0s)
ffmpeg -y -ss 41.8 -t 5.0 -i "$RAW2" -vf "scale=1920:1080,fps=30,format=yuv420p" "${ENC[@]}" "$WORK/06-clean-pass.mp4"

# 7. Crisp 2.5s logo endcard on #0d0e12 with fade-in/out
ffmpeg -y \
  -f lavfi -i "color=c=#0d0e12:s=1920x1080:r=30:d=2.5" \
  -loop 1 -t 2.5 -i "$LOGO" \
  -filter_complex "[0:v][1:v]overlay=(W-w)/2:(H-h)/2:format=auto,fade=t=in:st=0:d=0.45:color=#0d0e12,fade=t=out:st=2.05:d=0.45:color=#0d0e12,format=yuv420p[v]" \
  -map "[v]" "${ENC[@]}" "$WORK/07-endcard.mp4"

cat > "$WORK/concat.txt" <<'EOF'
file '01-cold-open.mp4'
file '02-panel-scroll.mp4'
file '03-ask-agent.mp4'
file '04-rovo-thinking.mp4'
file '05-rovo-verdict.mp4'
file '06-clean-pass.mp4'
file '07-endcard.mp4'
EOF

ffmpeg -y -f concat -safe 0 -i "$WORK/concat.txt" -c copy -movflags +faststart "$OUT"

echo "DONE: $OUT"
ls -lh "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,pix_fmt,width,height,r_frame_rate,codec_type -of default=noprint_wrappers=1 "$OUT"
