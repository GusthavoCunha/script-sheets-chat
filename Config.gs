/**
 * Configurações da integração Sheets -> Google Chat.
 *
 * WEBHOOK_URL: cole aqui a URL do webhook do espaço do Google Chat.
 *   Como obter: no Google Chat, abra o espaço desejado > clique no nome
 *   do espaço > "Apps e integrações" > "Webhooks" > "Adicionar webhook".
 *
 * SHEET_NAME: nome da aba que será monitorada.
 *
 * NOTIFY_COLUMNS: colunas (1-indexadas) que disparam notificação ao serem
 *   editadas. Deixe vazio ([]) para notificar em qualquer edição.
 *
 * HEADER_ROW: linha onde estão os cabeçalhos, usada para nomear os campos
 *   na mensagem enviada ao Chat.
 */
const CONFIG = {
  WEBHOOK_URL: 'COLE_AQUI_A_URL_DO_WEBHOOK_DO_GOOGLE_CHAT',
  SHEET_NAME: 'Página1',
  NOTIFY_COLUMNS: [],
  HEADER_ROW: 1,
};
