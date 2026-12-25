import { defineConfig } from '@playwright/test';

if (!process.env.E2E_URL) {
  throw new Error('Execute "node E2E/verificar.mjs": é ele que sobe o banco, a API e o front usados pelos testes.');
}

export default defineConfig({
  testDir: './testes',
  outputDir: './resultado/falhas',
  // Todos usam o mesmo banco, então cada teste cria os próprios registros e não altera os dos outros
  fullyParallel: true,
  workers: 6,
  // Folga para máquinas ocupadas: só faz diferença quando algo falha
  timeout: 150_000,
  expect: { timeout: 30_000 },
  reporter: [['list'], ['html', { outputFolder: './resultado/relatorio', open: 'never' }]],
  use: {
    baseURL: process.env.E2E_URL,
    // Usa o navegador já instalado. Para o Edge: E2E_NAVEGADOR=msedge
    channel: process.env.E2E_NAVEGADOR ?? 'chrome',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
    viewport: { width: 1280, height: 900 },
    actionTimeout: 30_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'sistema', testIgnore: /senha-do-administrador/ },
    // Trocar a senha encerra as outras sessões do administrador, então este espera os demais terminarem
    { name: 'administrador', testMatch: /senha-do-administrador/, dependencies: ['sistema'] }
  ]
});
