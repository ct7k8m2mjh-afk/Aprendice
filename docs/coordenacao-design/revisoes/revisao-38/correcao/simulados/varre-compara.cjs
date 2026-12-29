// compara a varredura das 57 instituições entre o arquivo antigo e o novo, campo a campo
const fs = require('fs');
for (const w of [1440, 1280]) {
  const a = JSON.parse(fs.readFileSync(`varre-velho-${w}.json`, 'utf8')), b = JSON.parse(fs.readFileSync(`varre-novo-${w}.json`, 'utf8'));
  let n = 0, anos = 0, eds = 0; const difs = [];
  const anda = (x, y, cam) => { if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) anda(x[k], y[k], cam + '.' + k); } else { n++; if (x !== y) difs.push(`${cam}: ${JSON.stringify(x)} → ${JSON.stringify(y)}`); } };
  for (const o of a) { anos += o.anos.length; for (const an of o.anos) eds += an.eds.length; }
  anda(a, b, '');
  console.log(`${w} px: ${a.length} instituições, ${anos} anos, ${eds} edições; ${n} valores comparados, ${difs.length} diferentes`);
  const tipos = {}; for (const d of difs) { const k = d.replace(/^\.\d+\.anos\.\d+\.eds\.\d+\./, '').replace(/^\.\d+\./, '').replace(/\.\d+/g, '.N').split(':')[0]; (tipos[k] = tipos[k] || []).push(d); }
  for (const [k, l] of Object.entries(tipos)) console.log(`   ${k}: ${l.length} · ex.: ${l.join(' || ').slice(0, 1500)}`);
}
