// troca um trecho de um arquivo SÓ na memória do teste (nada muda no disco): usado por sabota.cjs
const [arq, de, para] = JSON.parse(process.env.SABOTA);
export default {
  root: new URL('../../app', import.meta.url).pathname, cacheDir: new URL('./saida/cache-sab', import.meta.url).pathname,
  plugins: [{ name: 'sabota', enforce: 'pre', transform(c, id) { if (!id.split('?')[0].endsWith('/' + arq)) return; if (!c.includes(de)) { console.log('NAO-ACHEI'); return; } return { code: c.replace(de, () => para), map: null }; } }],
  test: { environment: 'jsdom', include: ['src/testes/**/*.test.ts'] },
};
