# script-sheets-chat

Conecta uma planilha do Google Sheets a um espaço do Google Chat. Existem
**duas opções**, ambas em Google Apps Script, dentro do mesmo projeto:

| Opção | Arquivos | Como funciona |
|---|---|---|
| **1. Webhook (simples)** | `Code.gs`, `Config.gs` | Dispara em qualquer edição/resposta de formulário e envia a linha inteira via webhook do Chat. Fácil de configurar, sem precisar mexer no Google Cloud Console. |
| **2. API (Sheets API + Chat API)** | `ApiCode.gs`, `ApiConfig.gs` | A cada edição, lê as **últimas 15 linhas** via Sheets API e envia ao Chat (via Chat API) **apenas os produtos ainda não notificados**, evitando duplicidade. Requer projeto do Google Cloud configurado. |

Você pode usar uma das duas ou as duas ao mesmo tempo — elas não conflitam.

## Arquivos

- `Code.gs` / `Config.gs` — Opção 1 (webhook).
- `ApiCode.gs` / `ApiConfig.gs` — Opção 2 (Sheets API + Chat API, com controle de duplicidade).
- `appsscript.json` — manifesto do projeto Apps Script (escopos e serviço avançado da Sheets API).

---

## Opção 1 — Webhook (simples)

1. Abra a planilha > **Extensões > Apps Script**.
2. Copie `Code.gs` e `Config.gs` para o projeto.
3. No Google Chat, abra o espaço desejado > nome do espaço >
   **Apps e integrações > Webhooks > Adicionar webhook**, copie a URL gerada.
4. Em `Config.gs`, cole a URL em `WEBHOOK_URL` e ajuste:
   - `SHEET_NAME`: nome exato da aba monitorada.
   - `NOTIFY_COLUMNS`: colunas (1 = A, 2 = B...) que disparam notificação. `[]` = qualquer edição.
   - `HEADER_ROW`: linha do cabeçalho.
5. Rode `testSendMessage` manualmente para validar (autorize as permissões).
6. Rode `setupTriggers` uma única vez para criar os gatilhos automáticos
   (`onEditTrigger` e `onFormSubmitTrigger`).

---

## Opção 2 — Sheets API + Chat API (sem repetir notificações)

Essa opção usa as APIs do Google diretamente (não o webhook simples) e
mantém um histórico de produtos já notificados, então a mesma notificação
nunca é enviada duas vezes — a cada edição, apenas as **últimas 15 linhas**
são analisadas.

### Pré-requisitos

1. No editor do Apps Script, vá em **Configurações do projeto** (ícone de
   engrenagem) e anote/confirme o **número do projeto do Google Cloud**
   vinculado (ou crie um projeto padrão se ainda usar o projeto padrão do Apps Script).
2. No [Google Cloud Console](https://console.cloud.google.com/apis/library)
   (no mesmo projeto), ative:
   - **Google Sheets API**
   - **Google Chat API**
3. De volta ao editor do Apps Script, no menu lateral **Serviços**, clique em
   **+** e adicione o serviço avançado **Google Sheets API**.

### Configuração

1. Copie `ApiCode.gs` e `ApiConfig.gs` para o projeto.
2. Em `ApiConfig.gs`, ajuste:
   - `SHEET_NAME`: nome exato da aba monitorada.
   - `PRODUCT_COLUMN_HEADER`: nome do cabeçalho da coluna usada como
     identificador único do produto (ex: `"Produto"` ou `"SKU"`). É essa
     coluna que define se algo já foi notificado.
   - `ROWS_TO_CHECK`: quantidade de últimas linhas analisadas a cada edição
     (padrão `15`).
   - `CHAT_SPACE`: deixe como está por enquanto, será preenchido no próximo passo.
3. Rode a função `listChatSpaces` manualmente, autorize as permissões
   solicitadas e veja o resultado em **Execuções** — copie o `name` do
   espaço desejado (formato `spaces/AAAAxxxxxxx`).
4. Cole esse valor em `CHAT_SPACE` em `ApiConfig.gs`.
5. Rode `testApiIntegration` manualmente para validar — produtos das
   últimas 15 linhas que ainda não foram notificados devem aparecer no Chat.
6. Rode `setupApiTrigger` uma única vez para criar o gatilho automático
   (`onEditApiTrigger`).

### Evitar/repetir notificações

- O controle de "já notificado" fica salvo em `PropertiesService` (persiste
  entre execuções), por valor da coluna `PRODUCT_COLUMN_HEADER`.
- Para forçar o reenvio de tudo, rode `resetNotifiedKeys` manualmente.

---

Pronto — a partir da configuração escolhida, edições relevantes na planilha
geram notificações automáticas no Google Chat.
