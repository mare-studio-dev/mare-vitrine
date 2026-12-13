#!/usr/bin/env bash
# Assa o céu nítido da foto dentro do vídeo das ondas, para o navegador não precisar de
# mask-image (que repintava o vídeo inteiro a cada quadro).
#
# Uso: scripts/assar-ceu.sh <foto> <video> <horizonte> <saida-sem-extensao>
# Ex.:  scripts/assar-ceu.sh public/fotos/mar.webp ondas-original.mp4 0.544 public/videos/ondas
#
# Acima do horizonte a foto cobre o vídeo por inteiro; do horizonte - 0,5% até o horizonte + 4%
# (mesmos números da antiga mascaraHorizonte) ela some em degradê e abaixo disso o vídeo
# fica intacto, pixel por pixel (a marca d'água do gerador está nessa parte e não pode ser tocada).
# Gera <saida>.mp4 (H.264) e <saida>.webm (VP9), 1920x1080, 24 fps.
set -euo pipefail

if [ "$#" -ne 4 ]; then
  echo "uso: $0 <foto> <video> <horizonte> <saida-sem-extensao>" >&2
  exit 1
fi
foto=$1 video=$2 horizonte=$3 saida=$4
crf_mp4=${CRF_MP4:-20}
crf_webm=${CRF_WEBM:-32}

alt=1080
inicio=$(awk -v h="$horizonte" -v a=$alt 'BEGIN { printf "%.2f", (h - 0.005) * a }')
fim=$(awk -v h="$horizonte" -v a=$alt 'BEGIN { printf "%.2f", (h + 0.04) * a }')

# A foto vira 1920x1080 (mesmo enquadramento do vídeo) com alfa 255 até "inicio", caindo a 0 em "fim".
filtro="[0:v]scale=1920:1080:flags=lanczos,format=yuva444p,\
geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*clip(1-(Y-${inicio})/(${fim}-${inicio}),0,1)'[ceu];\
[1:v]fps=24,scale=1920:1080:flags=lanczos,format=yuv444p[agua];\
[agua][ceu]overlay=shortest=1:format=yuv444,format=yuv420p[saida]"

entradas=(-loop 1 -i "$foto" -i "$video")

ffmpeg -hide_banner -loglevel warning -y "${entradas[@]}" -filter_complex "$filtro" -map '[saida]' -an -r 24 \
  -c:v libx264 -crf "$crf_mp4" -preset slow -pix_fmt yuv420p -movflags +faststart "$saida.mp4"

ffmpeg -hide_banner -loglevel warning -y "${entradas[@]}" -filter_complex "$filtro" -map '[saida]' -an -r 24 \
  -c:v libvpx-vp9 -crf "$crf_webm" -b:v 0 -row-mt 1 -pix_fmt yuv420p "$saida.webm"
