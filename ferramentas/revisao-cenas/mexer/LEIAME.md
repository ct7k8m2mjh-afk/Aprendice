# "Mexer" da página de aprovação: a página do livro inteira num arquivo só

1. Servidor do site em 4885 (`cd app && npx vite --port 4885`), depois, nesta pasta: `node grava.cjs` (grava `J.json`, o que a página pede). Troque as rotas no `for` e em `monta.py`.
2. Crie `app/vite.mexer.config.ts` (e apague depois; não vai no commit):
```ts
import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react'; import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({ base: './', plugins: [react(), viteSingleFile({ removeViteModuleLoader: true })], build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false, copyPublicDir: false, outDir: '../ferramentas/revisao-cenas/mexer/dist', emptyOutDir: true } });
```
   Se faltar o plugin: `npm i --no-save vite-plugin-singlefile`. Rode `cd app && npx vite build --config vite.mexer.config.ts`.
3. `python3 monta.py`: sai `mov-<nome>.html` para cada cena. Cena com ilustração: `PECAS='carros camaleao' python3 monta.py nome='rota'` (as pastas de `app/public/ilustracoes/cenas/` que ela usa). Na página de aprovação ele entra em `proto/` e no campo `abrir` da proposta, com `foco: '.fo-figura'`.
