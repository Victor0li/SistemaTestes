# Sistema de Testes

Projeto de exemplo para gestão acadêmica com testes automatizados em TypeScript.

## O que tem aqui

- API backend simples em `src/server.ts`
- Domínio e serviços para `Professor`, `Sala` e `Evento`
- Repositórios em memória para testar lógica sem dependências externas
- Testes unitários e de integração com Jest
- Testes E2E com Selenium WebDriver

## Instalação

```bash
npm install
```

## Executar o servidor

```bash
npm run dev
```

Depois disso, acesse `http://localhost:3000` no navegador.

## Executar testes

- Rodar todos os testes:

```bash
npm test
```

- Rodar em modo watch:

```bash
npm run test:watch
```

## Estrutura principal

- `src/domain` - entidades, regras de domínio e interfaces de repositório
- `src/aplication/services` - regras de aplicação e orquestração
- `src/infra` - implementação de repositórios em memória e controladores HTTP
- `tests` - casos de teste unitários e de interface

## Observações

- O projeto usa ESM e TypeScript.
- O Jest está configurado para processar arquivos `.ts` com `ts-jest`.
- O teste de interface E2E depende de um navegador Chrome controlado pelo Selenium WebDriver.
s