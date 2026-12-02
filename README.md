# React + TypeScript + Vite

O chat salva conversas e mensagens enviadas no `localStorage` usando o middleware `persist` do Zustand, na chave `offline-chat`. Ao recarregar ou reabrir a página, o histórico é restaurado. Rascunhos, autor selecionado e conversa ativa não são salvos; selecione uma conversa na sidebar para continuar.

## Validação do chat

Use Node.js 22.18 ou superior. Instale as dependências com `npm ci` e o navegador de teste com `npx playwright install chromium`.

- `npm test`: testes da store.
- `npm run test:e2e`: testes da interface no Chromium, em desktop e celular emulado. O Vite é iniciado automaticamente na porta 5174.
- `npm run lint`: análise estática.
- `npm run build`: verificação TypeScript e build de produção.

Veja os cenários e resultados da fase 4 em [.docs/features/validacao.md](.docs/features/validacao.md).

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
