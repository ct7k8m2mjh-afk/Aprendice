#!/bin/bash
# junta os vídeos das três soluções num só, sincronizados, para escolher vendo: tres-videos.sh <saida.mp4> <a.mp4> <b.mp4> <c.mp4>
D=$(mktemp -d); node -e '
const { chromium } = require("playwright"); (async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1944, height: 1290 } });
const f = (n, t, s) => `<div><b>${n}</b> ${t}</div>`;
await p.setContent(`<style>body{margin:0;background:#D9DCE8;font:600 34px "Inter Tight",sans-serif;color:#2B2722}div{position:absolute;height:60px;line-height:60px}</style>`);
const r = [[0, 0, "Ao lado do que muda"], [978, 0, "Grande, no alto"], [489, 651, "Papel preso"]];
await p.evaluate((r) => r.forEach(([x, y, t], i) => { const d = document.createElement("div"); d.style.left = x + 22 + "px"; d.style.top = y + "px"; d.textContent = `${i + 1}. ${t}`; document.body.append(d); }), r); await p.screenshot({ path: process.argv[1] + "/f.png" }); await b.close(); })();' $D
ffmpeg -v error -y -loop 1 -i $D/f.png -i $2 -i $3 -i $4 -filter_complex "[1]scale=966:-2[a];[2]scale=966:-2[b];[3]scale=966:-2[c];[0][a]overlay=0:60:shortest=1[x];[x][b]overlay=978:60[y];[y][c]overlay=489:711,scale=1944:-2,format=yuv420p[v]" -map "[v]" -r 30 -c:v libx264 -crf 20 -preset medium -movflags +faststart $1; rm -rf $D; ls -la $1
