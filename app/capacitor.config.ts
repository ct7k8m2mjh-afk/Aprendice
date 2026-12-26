import type { CapacitorConfig } from '@capacitor/cli';

// NÃO USADO: o APRENDICE é só site; aplicativo de loja está fora do plano (decisão do dono, 05/11/2026).
// Nenhum arquivo do site usa o Capacitor. Não gerar projetos de Android ou iPhone a partir daqui.
const config: CapacitorConfig = {
  appId: 'br.com.aprendice.app',
  appName: 'Aprendice',
  webDir: 'dist',
  backgroundColor: '#F1F1EE',
};

export default config;
