/** @type {import('jest').Config} */
const config = {
  testEnvironment: 'node',
  // Indica ao Jest para usar o ts-jest para compilar arquivos TypeScript
  preset: 'ts-jest',
  transform: {
    // Configura o ts-jest para suportar ESM (módulos nativos)
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        useESM: true,
      },
    ],
  },
  // Permite que o Jest entenda as extensões de arquivo de teste .ts como ESM
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    // Essa regra limpa os caminhos remanescentes das extensões '.js' nas importações
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  testMatch: ['**/tests/**/*.spec.ts'],
};

export default config;