# PRD — Múltiplas conversas no Chat Offline

## 1. Contexto e objetivo

Transformar o chat de conversa única em uma aplicação com múltiplas conversas independentes, acessíveis por uma sidebar à esquerda. Cada conversa deve manter seu histórico e seu rascunho, permitindo alternar entre elas sem misturar mensagens nem perder o texto ainda não enviado.

Este documento se baseia em `brain-dump.md`, nesta pasta, e nas decisões confirmadas pelo solicitante. Complementa o PRD original em `../prd.md` e substitui suas regras sobre conversa inicial, mensagem de exemplo e gerenciamento de estado quando houver conflito.

## 2. Decisões confirmadas

- Conversas e mensagens enviadas são persistidas no `localStorage` pelo middleware `persist` do Zustand. Rascunhos, autor selecionado e ID ativo existem apenas em memória e são reiniciados ao recarregar ou reabrir a página (ajuste confirmado após a fase 4).
- Criar uma conversa a ativa imediatamente e não adiciona nenhuma mensagem.
- O rascunho é preservado individualmente por conversa.
- A seleção de autor, usuário ou robô, é global: trocar de conversa mantém o autor selecionado.
- A conversa que recebeu a mensagem mais recente aparece no topo da lista.
- O gerenciamento de estado compartilhado utiliza Zustand, com a store em `src/stores`.
- Ajustes confirmados após a fase 3: a sidebar identifica cada conversa pela última mensagem enviada (ou “Nova conversa” enquanto vazia), o botão de autor usa apenas ícones com texto no `title`, e `Enter` envia enquanto `Shift+Enter` insere uma quebra de linha.

## 3. Escopo

### 3.1. Abertura da aplicação

- Sem dados salvos, o estado inicial deve conter uma lista vazia de conversas. Havendo dados salvos, deve restaurar as conversas e mensagens na ordem armazenada, com rascunhos vazios. Nenhuma conversa começa ativa.
- Sem conversas, a área principal deve orientar a criar uma pelo botão “Nova conversa”. Havendo histórico salvo e nenhuma conversa ativa, deve orientar a selecionar uma na sidebar ou criar outra.
- A mensagem de exemplo atual deixa de ser inserida automaticamente.
- O compositor permanece visível, com opacidade de 50%, campo desabilitado e botões de envio e seleção de autor desabilitados.
- O autor global começa como `user`, preservando o padrão atual.

### 3.2. Criação de conversa

- A sidebar deve oferecer um botão “Nova conversa”, disponível mesmo quando não houver conversas.
- Cada clique deve criar uma conversa com ID único, histórico vazio e rascunho vazio, tornando-a ativa imediatamente.
- A identificação visível da conversa deve ser a última mensagem enviada, tanto de usuário quanto de robô. Conversas vazias exibem “Nova conversa”. O ID continua sendo usado internamente para seleção e isolamento.
- Mensagens longas na sidebar devem ser truncadas em uma linha com reticências; o texto completo deve estar disponível no nome acessível e no `title`.
- A conversa recém-criada deve ficar acessível e identificada como ativa na sidebar.
- Criar outra conversa não deve apagar históricos ou rascunhos existentes, nem alterar o autor global.
- Uma conversa vazia deve exibir uma orientação para enviar a primeira mensagem, distinta do estado sem conversa ativa.

### 3.3. Seleção e alternância

- Selecionar uma conversa na sidebar deve atualizar o ID ativo e exibir exclusivamente seu histórico e seu rascunho.
- A conversa ativa deve ter indicação visual e estado acessível identificável.
- Trocar de conversa não deve enviar, limpar ou transferir o rascunho da conversa anterior.
- O autor selecionado deve permanecer igual ao alternar ou criar conversas.
- Selecionar a conversa já ativa não deve reiniciar seu estado.
- Selecionar uma conversa ou editar seu rascunho não deve alterar sua posição na lista.

### 3.4. Rascunho e autor

- O campo de texto deve ler e atualizar o rascunho da conversa ativa.
- Cada rascunho deve preservar o texto digitado, incluindo espaços e quebras de linha, durante a alternância entre conversas.
- Alterar o autor deve atualizar uma única seleção global, utilizada nos próximos envios de qualquer conversa.
- Alterar o autor não deve modificar mensagens já enviadas nem os rascunhos.
- O modo robô deve continuar aplicando a borda roxa do compositor. O botão exibe apenas o ícone do autor selecionado, com identificação textual pelo nome acessível e pelo `title` “Enviar como Usuário” ou “Enviar como Robô”.

### 3.5. Envio e isolamento do histórico

- Cada envio válido deve adicionar uma mensagem somente ao histórico da conversa ativa, com todas as propriedades do tipo `Message`: `id`, `content` e `author`.
- O ID da mensagem deve ser único e seu autor deve corresponder à seleção global no momento do envio.
- As mensagens devem permanecer na ordem de envio dentro de cada conversa.
- O envio deve limpar somente o rascunho da conversa que recebeu a mensagem e manter o autor global.
- Mensagens vazias ou compostas apenas por espaços e quebras de linha não devem ser enviadas.
- Sem uma conversa ativa válida, a ação de envio deve ser ignorada também na lógica de estado, independentemente do bloqueio visual.
- O botão de envio deve continuar desabilitado quando o rascunho não tiver conteúdo válido.
- Preservar a apresentação atual dos balões, os alinhamentos por autor, as quebras de linha e o redimensionamento do campo.
- O foco deve voltar ao campo após um envio válido.
- Com o campo focado, `Enter` deve enviar e `Shift+Enter` deve inserir uma quebra de linha. A composição de caracteres e a repetição automática da tecla não devem disparar envios.

### 3.6. Ordenação da sidebar

- Conversas com mensagens devem ser exibidas por ordem decrescente da atividade de envio: a que recebeu a mensagem mais recente fica no topo, seja a mensagem de usuário ou de robô.
- Uma mensagem válida enviada em qualquer conversa deve movê-la imediatamente para o topo.
- Conversas ainda sem mensagens devem aparecer depois das conversas com mensagens, da criação mais recente para a mais antiga.
- Criar uma conversa vazia não deve alterar a ordem relativa das conversas que já têm mensagens.
- Seleção, edição de rascunho, troca de autor e tentativa de envio inválido não contam como atividade para ordenação.
- A ordenação deve ser determinística inclusive quando duas ações ocorrerem no mesmo milissegundo; pode ser representada pela própria ordem da coleção ou por um contador sequencial em memória.

## 4. Layout responsivo e acessibilidade

- Em telas a partir do breakpoint `md` do projeto, a sidebar deve permanecer visível à esquerda e a área do chat deve ocupar o espaço restante.
- Abaixo desse breakpoint, a sidebar deve começar recolhida e ser aberta por um botão hamburger no canto superior esquerdo.
- No celular, a sidebar deve funcionar como painel sobreposto, fechando após criar ou selecionar uma conversa, pelo controle de fechar, pelo clique no fundo externo ou por `Escape`.
- Ao fechar o painel móvel, o foco deve retornar ao botão de abertura. Enquanto aberto, o foco deve permanecer no painel e o conteúdo ao fundo não deve receber interação.
- O botão hamburger deve ter nome acessível e comunicar se o painel está expandido.
- Botões e itens da lista devem ser operáveis por teclado, com foco visível. A sidebar deve ter nome acessível e a seleção ativa deve ser exposta semanticamente.
- IDs internos longos e prévias de mensagens longas não devem causar rolagem horizontal. A prévia completa deve continuar disponível pelo nome acessível e pelo `title`.
- O histórico e o compositor devem continuar alinhados e centralizados dentro da área disponível do chat, respeitando a largura máxima atual.
- O compositor fixo deve respeitar o espaço ocupado pela sidebar no desktop e não encobrir as últimas mensagens.
- A lista de conversas deve permitir rolagem quando ultrapassar a altura disponível, mantendo o botão de criação acessível.
- O bloqueio do compositor sem conversa ativa deve usar desabilitação semântica dos controles, além da opacidade de 50%.

## 5. Estado e arquitetura

### 5.1. Modelo de dados

Manter o tipo `Message` existente em `src/types/message.ts` sem remover propriedades. Declarar os novos tipos com `type` em `src/types`, seguindo a convenção do projeto.

Modelo conceitual mínimo:

```ts
type Conversation = {
  id: string;
  messages: Message[];
  draft: string;
};

type ChatState = {
  conversations: Conversation[];
  activeConversationId: string | null;
  selectedAuthor: MessageAuthor;
};
```

A ordenação pode ser mantida na própria coleção ou receber metadados internos de atividade e criação. Esses metadados não precisam ser adicionados a `Message` e não devem aparecer como horários na interface.

### 5.2. Responsabilidades da store

- Adicionar Zustand às dependências do projeto.
- Criar a store em `src/stores`, responsável pelos históricos, rascunhos, ID ativo e seleção global de autor.
- Expor ações para criar conversa, selecionar conversa, atualizar seu rascunho, alternar o autor e enviar mensagem.
- Derivar a conversa ativa a partir do ID, evitando manter uma segunda cópia de seu histórico ou rascunho em estado React local.
- Fazer o envio atualizar, na mesma operação de estado, o histórico, o rascunho e a posição da conversa na lista.
- Manter a integridade do ID ativo: ele deve ser `null` ou apontar para uma conversa existente. Selecionar um ID inexistente não deve alterar o estado válido atual.
- Utilizar `persist` e `createJSONStorage` do Zustand com `localStorage`, armazenando somente IDs das conversas e mensagens enviadas. Não persistir rascunhos, autor global ou ID ativo. Restaurar rascunhos vazios ao hidratar a store. Não utilizar `sessionStorage`, IndexedDB ou backend.
- O estado de abertura da sidebar móvel pode permanecer local à interface, pois não pertence aos dados das conversas.

### 5.3. Integração com os componentes atuais

- `Chat`: passa a compor sidebar, estados vazios, histórico ativo e compositor, deixando de manter o histórico único com `useState`.
- Novo componente de sidebar em `src/components`: apresenta criação, seleção e lista ordenada das conversas, com comportamento móvel.
- `MessageList` e `MessageBubble`: continuam responsáveis pela apresentação das mensagens, recebendo o histórico ativo.
- `MessageComposer`: passa a utilizar o rascunho da conversa ativa e a seleção global de autor; recebe ou deriva o estado de desabilitação.
- `AuthorToggle`: deve aceitar o bloqueio sem conversa ativa e refletir a seleção global.
- `App.tsx`: permanece como ponto enxuto de composição.
- A inicialização com `initialMessage` deve deixar de ser utilizada neste fluxo.

## 6. Fora do escopo

- Sincronização entre abas, backend e autenticação.
- Respostas automáticas de inteligência artificial; o robô continua sendo uma identidade de envio manual.
- Excluir, renomear manualmente, pesquisar, fixar ou arquivar conversas.
- Editar ou excluir mensagens, anexos e indicadores de entrega ou leitura.
- URLs próprias por conversa, importação ou exportação de dados.
- Redesenhar os balões ou implementar outras pendências do PRD original sem relação com múltiplas conversas.

## 7. Critérios de aceite

1. Ao abrir a aplicação sem dados salvos, não existem conversas, nenhuma está ativa e aparece uma orientação para criar a primeira. Havendo dados salvos, o histórico é restaurado e aparece uma orientação para selecionar uma conversa.
2. Sem conversa ativa, o compositor tem opacidade de 50%; campo, envio e seleção de autor estão desabilitados, e a lógica não permite enviar mensagens.
3. “Nova conversa” cria um ID único, ativa a conversa imediatamente e apresenta histórico e rascunho vazios, sem mensagem de exemplo.
4. A sidebar exibe a última mensagem enviada de cada conversa (ou “Nova conversa” enquanto vazia) e identifica qual está ativa.
5. Mensagens enviadas na conversa A não aparecem na conversa B; ao voltar para A, seu histórico permanece íntegro e na ordem original.
6. Um rascunho multilinha digitado em A permanece exatamente igual ao visitar B e retornar. Enviar em B não altera o rascunho de A.
7. Selecionar robô em A e alternar para B mantém robô selecionado. Criar outra conversa também preserva essa seleção.
8. As mensagens preservam `id`, `content` e `author`, e trocar o autor não modifica mensagens existentes.
9. Um envio válido limpa apenas o rascunho da conversa correspondente e mantém o autor global.
10. Conteúdo vazio ou composto apenas por espaços e quebras de linha não cria mensagem nem altera a ordenação.
11. A conversa que recebe uma mensagem válida passa para o topo; um novo envio em outra conversa a coloca no topo em seguida.
12. Conversas vazias ficam abaixo das que têm mensagens e, entre si, da criação mais recente para a mais antiga.
13. Alternar conversas, editar rascunhos ou alterar o autor não muda a ordem da lista.
14. Recarregar ou reabrir a página preserva conversas e mensagens enviadas, na mesma ordem, descarta rascunhos, restaura o autor usuário e retorna ao estado sem conversa ativa.
15. No desktop, a sidebar permanece visível à esquerda e não sobrepõe o histórico ou o compositor.
16. No celular, o botão hamburger abre o painel, e criação, seleção, fechamento explícito, clique externo e `Escape` o fecham conforme especificado.
17. O painel móvel gerencia o foco, e todos os controles podem ser usados por teclado, com indicação acessível da conversa ativa.
18. Listas extensas, IDs internos longos e prévias longas não causam rolagem horizontal nem impedem o acesso ao botão de criação; prévias usam reticências e oferecem o texto completo no `title`.
19. Os estilos atuais do histórico e do autor são preservados, e o compositor não encobre as últimas mensagens.
20. `npm run lint` e `npm run build` terminam com sucesso após a implementação.
21. `Enter` envia, `Shift+Enter` preserva quebras de linha, composição e repetição automática da tecla não enviam, e o foco retorna ao campo após o envio.
22. O botão de autor exibe somente o ícone correspondente, preservando nome acessível, estado selecionado e texto no `title`.

## 8. Plano de implementação

### Etapa 1 — Tipos e store

- [x] Adicionar Zustand e declarar os tipos necessários em `src/types`.
- [x] Criar a store em `src/stores` com estado inicial vazio e autor global usuário.
- [x] Implementar ações e regras de isolamento, validação e ordenação.

### Etapa 2 — Integração do chat e compositor

- [x] Substituir o histórico único pela conversa ativa da store.
- [x] Remover a inserção automática da mensagem de exemplo.
- [x] Conectar rascunho por conversa e autor global ao compositor.
- [x] Implementar estados vazios e desabilitação completa sem conversa ativa.

### Etapa 3 — Sidebar e responsividade

- [x] Implementar lista por última mensagem (ajuste posterior à fase 3), criação, seleção e destaque da conversa ativa.
- [x] Aplicar ordenação por envio e a regra das conversas vazias.
- [x] Ajustar a área do chat e o compositor ao layout com sidebar.
- [x] Implementar painel móvel, fechamento e gerenciamento de foco.

### Etapa 4 — Validação

- [x] Validar os critérios de aceite com pelo menos três conversas, incluindo uma vazia, rascunhos distintos e envios alternados.
- [x] Verificar isolamento de históricos, preservação de rascunhos e seleção global de autor.
- [x] Validar desktop, celular, navegação por teclado, IDs internos e prévias longas e lista com rolagem.
- [x] Executar `npm run lint` e `npm run build` e corrigir eventuais falhas.

## 9. Definição de pronto

A funcionalidade estará concluída quando os critérios de aceite forem atendidos, o fluxo de múltiplas conversas tiver sido validado em desktop e celular, e lint e build passarem.

As quatro etapas foram concluídas. Os cenários executados, os resultados e os limites da validação estão registrados em [validacao.md](validacao.md).
