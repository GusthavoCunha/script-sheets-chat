/**
 * Configuração da integração via API (Google Sheets API + Google Chat API),
 * alternativa ao webhook simples usado em Config.gs / Code.gs.
 *
 * Pré-requisitos (ver passo a passo completo no README.md):
 *  1. Vincular o projeto Apps Script a um projeto padrão do Google Cloud
 *     (Configurações do projeto > "Número do projeto do Google Cloud").
 *  2. Nesse projeto do Cloud, ativar "Google Sheets API" e "Google Chat API"
 *     em https://console.cloud.google.com/apis/library.
 *  3. No editor do Apps Script, adicionar o serviço avançado "Google Sheets API"
 *     (ícone "+" ao lado de "Serviços" no menu lateral).
 *  4. Descobrir o ID do espaço do Chat (formato "spaces/AAAAxxxxxxx"): depois
 *     de autorizar o script, rode a função listChatSpaces() e veja o
 *     resultado em "Execuções".
 */
const API_CONFIG = {
  SPREADSHEET_ID: '', // vazio = usa a planilha vinculada ao script
  SHEET_NAME: 'Página1',
  HEADER_ROW: 1,
  PRODUCT_COLUMN_HEADER: 'Produto',
  ROWS_TO_CHECK: 15,
  CHAT_SPACE: 'spaces/COLE_AQUI_O_ID_DO_ESPACO',
  NOTIFIED_KEYS_LIMIT: 300,
};
