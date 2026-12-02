# Validação da fase 4 — Múltiplas conversas

Nota posterior à fase 4: a persistência foi adicionada a pedido do solicitante. O descarte de mensagens ao recarregar, citado no registro histórico abaixo, foi substituído pela restauração de conversas e mensagens enviadas. Rascunhos, autor selecionado e ID ativo continuam sem persistência. Um teste simples de serialização e reidratação foi adicionado em `tests/chatStore.test.mjs`.

Executada em 02/12/2026, considerando os ajustes confirmados após a fase 3: última mensagem na sidebar, ícones de autor com `title`, envio por Enter e quebra de linha por Shift+Enter.

## Resultados

| Comando | Resultado |
| --- | --- |
| `npm test` | 5 testes da store passaram. |
| `npm run test:e2e` | 9 testes de navegador passaram. O cenário exclusivo do painel móvel é ignorado no projeto desktop. |
| `npm run lint` | Passou. |
| `npm run build` | Passou. |

## Cobertura

Os testes em `tests/chatStore.test.mjs` verificam o estado inicial, IDs únicos, seleção inválida, isolamento, rascunhos, autor global, envio atômico, mensagens inválidas e ordenação independente da precisão do relógio.

Os testes em `tests/e2e/chat.spec.ts` executam o fluxo real da interface no Chromium:

| Cenário | Verificações |
| --- | --- |
| Abertura e recarga | Estado vazio, controles semanticamente desabilitados, opacidade de 50%, ausência de mensagem de exemplo e descarte de mensagens, rascunhos e autor ao recarregar. |
| Três conversas | Duas com mensagens e uma vazia, envios alternados por usuário e robô, ordem da sidebar, seleção ativa acessível, rascunhos distintos com espaços e quebras de linha, seleção repetida e bloqueio de envio vazio. |
| Compositor | Enter, Shift+Enter, composição de caracteres, repetição da tecla, envio pelo botão, restauração do foco, ícones com nomes acessíveis e `title`, borda roxa e quebras de linha dos balões. |
| Layout e rolagem | 45 conversas com IDs internos de mais de 250 caracteres, prévias de mais de 500 caracteres, histórico extenso, reticências, texto completo no `title`, ausência de rolagem horizontal, botão de criação acessível durante a rolagem e campo com altura máxima de 160 px sem encobrir a última mensagem. |
| Painel móvel | Abertura pelo teclado, Tab e Shift+Tab dentro do painel, bloqueio de foco no fundo, fechamento por Escape, botão, clique externo, criação e seleção; foco restaurado no hamburger e `aria-expanded` atualizado. |
| Breakpoint | Painel fechado ao passar para 768 px, sidebar desktop visível e fundo desbloqueado; retorno ao painel recolhido em 767 px. |

Foram conferidas também as capturas de layout em desktop e celular geradas pelo teste de rolagem. Os testes usam desktop de 1280 × 800 e celular emulado de 390 × 844; a validação não cobre aparelhos físicos ou outros motores de navegador.

## Correção encontrada

O diálogo nativo permitia que Shift+Tab no primeiro controle deixasse o foco fora do painel. A sidebar agora trata explicitamente Tab e Shift+Tab nas extremidades, mantendo o ciclo entre seus botões. O teste de regressão passou nas duas direções.

## Reprodução

Use Node.js 22.18 ou superior. Após `npm ci`, execute `npx playwright install chromium` uma vez para instalar o navegador de teste. Em seguida, execute os quatro comandos da tabela de resultados.

O Playwright inicia e encerra o Vite automaticamente na porta 5174, que precisa estar livre. Capturas de layout, erros e traces de falhas ficam em `test-results/`, ignorado pelo Git.
