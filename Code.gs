/**
 * Integração Google Sheets -> Google Chat.
 *
 * Envia uma notificação ao Google Chat sempre que uma linha é
 * adicionada/editada na planilha, usando um webhook de incoming app.
 *
 * Instalação:
 *  1. Abra a planilha > Extensões > Apps Script.
 *  2. Cole este arquivo e o Config.gs no projeto.
 *  3. Preencha CONFIG.WEBHOOK_URL em Config.gs.
 *  4. Em "Acionadores" (relógio na lateral), crie um gatilho para
 *     onEditTrigger -> "Ao editar" (instalável, necessário para chamar
 *     UrlFetchApp) e, se quiser notificar em respostas de formulário,
 *     outro para onFormSubmitTrigger -> "Ao enviar formulário".
 */

function onEditTrigger(e) {
  try {
    if (!e || !e.range) return;

    const sheet = e.range.getSheet();
    if (sheet.getName() !== CONFIG.SHEET_NAME) return;

    const editedColumn = e.range.getColumn();
    const editedRow = e.range.getRow();

    if (editedRow <= CONFIG.HEADER_ROW) return;

    if (CONFIG.NOTIFY_COLUMNS.length > 0 &&
        CONFIG.NOTIFY_COLUMNS.indexOf(editedColumn) === -1) {
      return;
    }

    const rowData = getRowAsObject_(sheet, editedRow);
    const message = buildCardMessage_(
      'Planilha atualizada',
      `Linha ${editedRow} foi editada em "${sheet.getName()}"`,
      rowData
    );

    sendChatMessage_(message);
  } catch (err) {
    console.error('onEditTrigger falhou: ' + err);
  }
}

function onFormSubmitTrigger(e) {
  try {
    const sheet = e.range.getSheet();
    if (sheet.getName() !== CONFIG.SHEET_NAME) return;

    const row = e.range.getRow();
    const rowData = getRowAsObject_(sheet, row);
    const message = buildCardMessage_(
      'Nova resposta recebida',
      `Novo registro adicionado em "${sheet.getName()}"`,
      rowData
    );

    sendChatMessage_(message);
  } catch (err) {
    console.error('onFormSubmitTrigger falhou: ' + err);
  }
}

function getRowAsObject_(sheet, row) {
  const lastColumn = sheet.getLastColumn();
  const headers = sheet
    .getRange(CONFIG.HEADER_ROW, 1, 1, lastColumn)
    .getValues()[0];
  const values = sheet.getRange(row, 1, 1, lastColumn).getValues()[0];

  const data = {};
  headers.forEach((header, i) => {
    const key = header ? String(header).trim() : `Coluna ${i + 1}`;
    if (key) data[key] = values[i];
  });
  return data;
}

function buildCardMessage_(title, subtitle, rowData) {
  const widgets = Object.keys(rowData)
    .filter((key) => rowData[key] !== '' && rowData[key] !== null)
    .map((key) => ({
      decoratedText: {
        topLabel: key,
        text: String(rowData[key]),
      },
    }));

  return {
    cardsV2: [
      {
        cardId: 'sheet-update-' + new Date().getTime(),
        card: {
          header: {
            title: title,
            subtitle: subtitle,
            imageUrl: 'https://www.gstatic.com/images/icons/material/system/2x/table_chart_googblue_48dp.png',
          },
          sections: [
            {
              widgets: widgets.length > 0
                ? widgets
                : [{ textParagraph: { text: 'Sem dados na linha.' } }],
            },
          ],
        },
      },
    ],
  };
}

function sendChatMessage_(message) {
  if (!CONFIG.WEBHOOK_URL || CONFIG.WEBHOOK_URL.indexOf('COLE_AQUI') !== -1) {
    throw new Error('Configure CONFIG.WEBHOOK_URL em Config.gs antes de usar.');
  }

  const response = UrlFetchApp.fetch(CONFIG.WEBHOOK_URL, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(message),
    muteHttpExceptions: true,
  });

  const code = response.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error(`Falha ao enviar para o Chat (HTTP ${code}): ${response.getContentText()}`);
  }
}

/**
 * Envia uma mensagem de teste para validar a configuração do webhook.
 * Execute manualmente pelo editor do Apps Script.
 */
function testSendMessage() {
  sendChatMessage_(
    buildCardMessage_('Teste de integração', 'Sheets conectado ao Chat com sucesso ✅', {
      Status: 'OK',
      Data: new Date().toLocaleString('pt-BR'),
    })
  );
}

/**
 * Cria os gatilhos instaláveis automaticamente. Execute manualmente uma
 * única vez pelo editor do Apps Script para configurar o projeto.
 */
function setupTriggers() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ScriptApp.getProjectTriggers()
    .filter((t) => ['onEditTrigger', 'onFormSubmitTrigger'].includes(t.getHandlerFunction()))
    .forEach((t) => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('onEditTrigger')
    .forSpreadsheet(ss)
    .onEdit()
    .create();

  ScriptApp.newTrigger('onFormSubmitTrigger')
    .forSpreadsheet(ss)
    .onFormSubmit()
    .create();

  console.log('Gatilhos configurados com sucesso.');
}
