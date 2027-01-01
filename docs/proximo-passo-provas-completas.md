# Próximo passo: trazer provas completas (rede liberada)

> Nota de 22/12/2026: este roteiro já foi cumprido em boa parte: há mais de 400 provas em `app/conteudo-fonte/provas/`. Antes de seguir algo daqui, valem as decisões mais novas de `docs/pedidos-do-dono.md`: só provas de 2020 em diante (09/11/2026) e parar a busca das provas bloqueadas, que o dono baixa à mão (10/11/2026). A lista de domínios abaixo não cobre o catálogo todo; confira o campo `site` em `app/conteudo-fonte/catalogo-vestibulares.json`.

## 1. Liberar a rede (o dono faz, uma vez)
1. Na barra de título da sessão, abra o menu do ambiente e clique em **Edit**.
2. Em **Network access**, escolha uma das duas opções:
   - **Acesso total** (recomendado nesta fase: são dezenas de sites de universidades); ou
   - **Limitado**, colando em **Allowed domains** os domínios abaixo e mantendo marcada a caixa **Allow package managers**.
3. Abra uma **sessão nova**. A mudança só vale em sessões novas.

Passo a passo oficial: https://code.claude.com/docs/en/cloud-environments#network-access

Domínios oficiais tirados do catálogo (`app/conteudo-fonte/catalogo-vestibulares.json`), um por linha:

```
gov.br
fuvest.br
vunesp.com.br
unesp.br
unicamp.br
unifesp.br
famerp.br
famema.br
fcmsantacasasp.edu.br
saocamilo-sp.br
fmabc.br
fmj.br
puc-campinas.edu.br
pucsp.br
cmmg.edu.br
unifenas.br
unimontes.br
uerj.br
emescam.br
uel.br
ufpr.br
uem.br
uepg.br
unioeste.br
pucpr.br
ufsc.br
acafe.org.br
ufrgs.br
upe.br
upe.pe.gov.br
bahiana.edu.br
uefs.br
uneb.br
uesb.br
uncisal.edu.br
uece.br
uema.br
unifor.br
uern.br
uea.edu.br
uepa.br
ufam.edu.br
uerr.edu.br
uft.edu.br
unb.br
cebraspe.org.br
ufg.br
ueg.br
uems.br
```

## 2. O que a sessão nova faz (roteiro já aprovado pelo dono)
Seguir a linha de produção de `docs/fabrica-de-conteudo-api.md`.

1. **Ingestão (sem IA).** Baixar da fonte oficial o caderno de prova e o gabarito oficial. Respeitar o robots.txt e não fazer download em massa sem pausa.
2. **Recorte.** Gerar um print fiel por questão, com o número, a página e o link do PDF. Conferir o recorte por amostra.
3. **Gabarito.** Ligar cada questão ao gabarito oficial. Questão anulada não entra. Sem gabarito publicado (ou só com o preliminar), a questão pode entrar com o gabarito do Aprendice: dois especialistas resolvem às cegas e ela só entra se os dois chegarem à mesma letra (a mesma do preliminar, quando houver), com o aviso ao aluno (CLAUDE.md, princípio 2; dono, 11/11/2026).
4. **Banco.** Gravar as questões no formato de `app/src/dados/tipos.ts` com ids novos e estáveis (`P` + hash do PDF e do número). Matérias novas: `fis`, `his`, `geo`, `ing`, `fs` (Filosofia e Sociologia, uma matéria só). As provas aparecem sozinhas no app como simulados por prova (`app/src/dados/provas.ts`, função `edicoes`).
5. **Classificação e resoluções.** Feitas depois, pela fábrica de conteúdo, com revisão em lentes. Até lá o simulado funciona só com gabarito, e a resolução aparece como "em revisão".

**Onda 1:** uma prova recente completa de cada região, nesta ordem:
- ENEM (INEP)
- Fuvest
- Unesp
- Unicamp
- UEL
- UFPR
- Acafe
- UFRGS (fora: a Coperse vende as provas e o dono decidiu não comprar — 09/11/2026)
- Uerj
- UPE
- Bahiana
- UEA
- UnB
