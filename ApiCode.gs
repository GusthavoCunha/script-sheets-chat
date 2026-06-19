/**
 * Integração Google Sheets API -> Google Chat API.
 *
 * A cada edição na planilha, lê as últimas API_CONFIG.ROWS_TO_CHECK linhas
 * via Sheets API e envia ao Chat (via Chat API) apenas os produtos que ainda
 * não foram notificados, evitando duplicidade. O controle de "já notificado"
 * é mantido em PropertiesService (persistente entre execuções).
 *
 * Instalação:
 *  1. Siga os pré-requisitos descritos em ApiConfig.gs.
 *  2. Preencha CHAT_SPACE em ApiConfig.gs (rode listChatSpaces() para achar o ID).
 *  3. Execute testApiIntegration() manualmente para validar e autorizar.
 *  4. Execute setupApiTrigger() uma única vez para criar o gatilho automático.
 */

function onEditApiTrigger(e) {
  try {
    if (!e || !e.range) return;

    const sheet = e.range.getSheet();
    if (sheet.getName() !== API_CONFIG.SHEET_NAME) return;
    if (e.range.getRow() <= API_CONFIG.HEADER_ROW) return;

    checkAndNotifyNewProducts_();
  } catch (err) {
    console.error('onEditApiTrigger falhou: ' + err);
  }
}

function checkAndNotifyNewProducts_() {
  const rows = getLastRowsViaSheetsApi_();
  if (rows.length === 0) return;

  const notifiedKeys = getNotifiedKeys_();
  let hasNewKeys = false;

  rows.forEach((row) => {
    const productValue = row[API_CONFIG.PRODUCT_COLUMN_HEADER];
    if (!productValue) return;

    const key = String(productValue).trim();
    if (!key || notifiedKeys.has(key)) return;

    sendChatApiMessage_(buildApiCardMessage_(row));
    notifiedKeys.add(key);
    hasNewKeys = true;
  });

  if (hasNewKeys) saveNotifiedKeys_(notifiedKeys);
}

/**
 * Lê a planilha usando a Sheets API (serviço avançado), retornando apenas as
 * últimas ROWS_TO_CHECK linhas de dados como objetos { cabeçalho: valor }.
 */
function getLastRowsViaSheetsApi_() {
  const spreadsheetId = API_CONFIG.SPREADSHEET_ID || SpreadsheetApp.getActiveSpreadsheet().getId();
  const range = `${API_CONFIG.SHEET_NAME}!A${API_CONFIG.HEADER_ROW}:Z`;

  const response = Sheets.Spreadsheets.Values.get(spreadsheetId, range);
  const values = response.values || [];
  if (values.length <= 1) return [];

  const headers = values[0];
  const dataRows = values.slice(1).slice(-API_CONFIG.ROWS_TO_CHECK);

  return dataRows.map((rowValues) => {
    const row = {};
    headers.forEach((header, i) => {
      if (header) row[header] = rowValues[i] !== undefined ? rowValues[i] : '';
    });
    return row;
  });
}

function getNotifiedKeys_() {
  const stored = PropertiesService.getScriptProperties().getProperty('NOTIFIED_PRODUCT_KEYS');
  if (!stored) return new Set();
  try {
    return new Set(JSON.parse(stored));
  } catch (err) {
    return new Set();
  }
}

function saveNotifiedKeys_(keysSet) {
  let keys = Array.from(keysSet);
  if (keys.length > API_CONFIG.NOTIFIED_KEYS_LIMIT) {
    keys = keys.slice(keys.length - API_CONFIG.NOTIFIED_KEYS_LIMIT);
  }
  PropertiesService.getScriptProperties().setProperty('NOTIFIED_PRODUCT_KEYS', JSON.stringify(keys));
}

function buildApiCardMessage_(row) {
  const widgets = Object.keys(row)
    .filter((key) => row[key] !== '' && row[key] !== null)
    .map((key) => ({
      decoratedText: { topLabel: key, text: String(row[key]) },
    }));

  return {
    cardsV2: [
      {
        cardId: 'product-' + new Date().getTime(),
        card: {
          header: {
            title: 'Novo produto na planilha',
            subtitle: String(row[API_CONFIG.PRODUCT_COLUMN_HEADER] || ''),
            imageUrl: 'https://www.gstatic.com/images/icons/material/system/2x/table_chart_googblue_48dp.png',
          },
          sections: [
            { widgets: widgets.length > 0 ? widgets : [{ textParagraph: { text: 'Sem dados na linha.' } }] },
          ],
        },
      },
    ],
  };
}

function sendChatApiMessage_(message) {
  if (!API_CONFIG.CHAT_SPACE || API_CONFIG.CHAT_SPACE.indexOf('COLE_AQUI') !== -1) {
    throw new Error('Configure API_CONFIG.CHAT_SPACE em ApiConfig.gs antes de usar.');
  }

  const url = `https://chat.googleapis.com/v1/${API_CONFIG.CHAT_SPACE}/messages`;
  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: JSON.stringify(message),
    muteHttpExceptions: true,
  });

  const code = response.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error(`Falha ao enviar via Chat API (HTTP ${code}): ${response.getContentText()}`);
  }
}

/**
 * Lista os espaços do Chat acessíveis pela sua conta, para você descobrir o
 * ID a colocar em API_CONFIG.CHAT_SPACE. Rode manualmente e veja o resultado
 * em "Execuções" no editor do Apps Script.
 */
function listChatSpaces() {
  const response = UrlFetchApp.fetch('https://chat.googleapis.com/v1/spaces', {
    method: 'get',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true,
  });
  console.log(response.getContentText());
}

/**
 * Roda a checagem manualmente, útil para validar a configuração e autorizar
 * os escopos antes de criar o gatilho automático.
 */
function testApiIntegration() {
  checkAndNotifyNewProducts_();
}

/**
 * Cria o gatilho instalável que dispara checkAndNotifyNewProducts_ a cada
 * edição na planilha. Execute manualmente uma única vez.
 */
function setupApiTrigger() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'onEditApiTrigger')
    .forEach((t) => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('onEditApiTrigger').forSpreadsheet(ss).onEdit().create();
  console.log('Gatilho onEditApiTrigger configurado.');
}

/**
 * Limpa o histórico de produtos já notificados, caso você queira reenviar
 * notificações para itens que já constam como notificados.
 */
function resetNotifiedKeys() {
  PropertiesService.getScriptProperties().deleteProperty('NOTIFIED_PRODUCT_KEYS');
}
