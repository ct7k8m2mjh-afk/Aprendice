/* Ver muitas referências de uma vez, antes de desenhar (regra do dono: referência antes de fazer, específica e em vários lugares).
   node ferramentas/visual/referencias.cjs fotos  <pasta> <endereço> [endereço…]     abre cada página no navegador e fotografa
   node ferramentas/visual/referencias.cjs quadros <pasta> <vídeo ou gif> [quantos] [de] [até]   folha com o vídeo quadro a quadro
   <pasta> fica fora do repositório (ele é público: imagem dos outros não entra nele; o que entra é o link).
   Abrem daqui (testado em 01/01/2027): br.pinterest.com/search/pins/?q=…  ·  www.flickr.com/search/?text=…  ·  mixkit.co/free-stock-video/<assunto>/
   (os .mp4 estão no código da página)  ·  tenor.com/search/<assunto>-gifs (.mp4 e .gif)  ·  commons.wikimedia.org/wiki/Category:…
   ·  api.inaturalist.org/v1/observations?taxon_name=<espécie>&photos=true (bicho de verdade)  ·  api.sketchfab.com/v3/search?type=models&q=…
   YouTube não toca daqui: dá para ver a capa e três quadros de cada vídeo em i.ytimg.com/vi/<id>/maxresdefault.jpg, hq1.jpg, hq2.jpg e hq3.jpg. */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const [modo, pasta, ...resto] = process.argv.slice(2);
const sai = m => { console.error(m); process.exit(2); };
if (!['fotos', 'quadros'].includes(modo) || !pasta || !resto.length) sai(fs.readFileSync(__filename, 'utf8').split('*/')[0].slice(3));
fs.mkdirSync(pasta, { recursive: true });
try { execFileSync('git', ['-C', pasta, 'rev-parse', '--is-inside-work-tree'], { stdio: 'pipe' }); sai('A pasta está dentro do repositório, que é público. Use uma pasta temporária, fora dele.'); } catch (e) { if (e.code === undefined && e.status === undefined) throw e; }

if (modo === 'fotos') (async () => {
  const { chromium } = require('playwright'), b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 1500 }, locale: 'pt-BR' });
  await Promise.all(resto.map(async (u, i) => {
    const p = await c.newPage(), f = path.join(pasta, `ref-${process.pid}-${i + 1}.jpg`);
    try {
      const r = await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 40000 }); await p.waitForTimeout(3000);
      await p.screenshot({ path: f, type: 'jpeg', quality: 82 }); console.log(r && r.status() === 200 ? 'abriu ' : 'recusou', f, u);
    } catch (e) { console.log('não abriu', e.message.split('\n')[0].slice(0, 90), u); }
  }));
  await b.close();
})();
else {
  const [video, n = '12', de = '0', ate] = resto, saida = path.join(pasta, `quadros-${process.pid}.jpg`);
  let v = video;
  if (/^https:/.test(video)) { v = path.join(pasta, 'video-' + path.basename(new URL(video).pathname)); execFileSync('curl', ['-sSfL', '-m', '60', '-o', v, video]); }
  const dura = ate ? ate - de : Math.max(0.1, parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v])) - de), col = Math.min(4, +n), lin = Math.ceil(n / col);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', de, '-t', String(dura), '-i', v, '-vf', `fps=${n / dura},scale=420:-2,tile=${col}x${lin}:padding=6`, '-frames:v', '1', '-q:v', '3', saida]);
  console.log('quadros', saida, `${n} quadros em ${dura.toFixed(1)} s, da esquerda para a direita`);
}
