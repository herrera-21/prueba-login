import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command:
        'dotnet run --project ../backend/src/Productos.Api/Productos.Api.csproj --no-launch-profile',
      url: 'http://localhost:5080/health',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        ASPNETCORE_ENVIRONMENT: 'Development',
        ASPNETCORE_URLS: 'http://localhost:5080',
        ConnectionStrings__DefaultConnection:
          'Server=localhost\\SQLEXPRESS;Database=ProductosDb_E2E;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true',
        Jwt__Key:
          'e2e_jwt_signing_key_with_more_than_32_characters_1234567890',
        Jwt__Issuer: 'ProductosApi',
        Jwt__Audience: 'ProductosFrontend',
      },
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
})
