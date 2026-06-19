# script-sheets-chat

Script do Google Apps Script que conecta uma planilha do Google Sheets a um
espaço do Google Chat: sempre que uma linha é adicionada ou editada na
planilha, uma notificação formatada (card) é enviada automaticamente para o
Chat via webhook.

## Arquivos

- `Code.gs` — lógica principal (gatilhos, montagem da mensagem, envio via webhook).
- `Config.gs` — configurações editáveis (URL do webhook, aba monitorada, colunas, etc).
- `appsscript.json` — manifesto do projeto Apps Script.

## Como instalar

1. Crie ou abra a planilha do Google Sheets que deseja monitorar.
2. Vá em **Extensões > Apps Script**.
3. Apague o conteúdo padrão e crie os arquivos `Code.gs`, `Config.gs` e
   `appsscript.json` deste repositório, copiando o conteúdo de cada um.
4. No Google Chat, abra o espaço desejado, clique no nome do espaço >
   **Apps e integrações > Webhooks > Adicionar webhook**, dê um nome e copie
   a URL gerada.
5. Em `Config.gs`, cole a URL no campo `WEBHOOK_URL` e ajuste:
   - `SHEET_NAME`: nome exato da aba a ser monitorada.
   - `NOTIFY_COLUMNS`: lista de colunas (1 = A, 2 = B...) que disparam
     notificação. Deixe `[]` para notificar em qualquer edição.
   - `HEADER_ROW`: linha do cabeçalho (geralmente `1`).
6. No editor do Apps Script, selecione a função `testSendMessage` e clique em
   **Executar** para validar a conexão. Autorize as permissões solicitadas.
   Uma mensagem de teste deve aparecer no espaço do Chat.
7. Selecione a função `setupTriggers` e execute uma única vez. Isso cria os
   gatilhos automáticos:
   - `onEditTrigger`: dispara ao editar qualquer célula da planilha.
   - `onFormSubmitTrigger`: dispara quando a planilha recebe uma resposta de
     formulário vinculado (opcional, se a planilha tiver um Google Forms
     conectado).

Pronto — a partir daí, qualquer edição relevante na planilha envia uma
notificação formatada para o Google Chat.
