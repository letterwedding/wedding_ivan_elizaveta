const SHEET_ID = '1EAA9hOrOEKkuIb7QPTiScmzRwcw6MbPE5zLN5v8v4rw';

function doPost(event) {
  const data = event.parameter;
  const name = String(data.fullName || '').trim();
  const id = String(data.requestId || '');
  const lock = LockService.getScriptLock();
  let ok = false;

  try {
    if (!name || name.length > 150 || !/^[a-f0-9-]{36}$/i.test(id) ||
        !['Буду', 'Не смогу прийти'].includes(data.attendance)) {
      throw new Error('Некорректный ответ');
    }
    lock.waitLock(15000);
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Ответы');
    const count = sheet.getLastRow() - 1;
    const existing = count > 0 && sheet.getRange(2, 4, count, 1)
      .createTextFinder(id).matchEntireCell(true).findNext();
    if (!existing) {
      const literalName = /^[=+@-]/.test(name) ? "'" + name : name;
      sheet.appendRow([new Date(), literalName, data.attendance, id]);
      SpreadsheetApp.flush();
    }
    ok = true;
  } catch (error) {
    console.error(error.message);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
  return ContentService.createTextOutput(JSON.stringify({ok, requestId: id}))
    .setMimeType(ContentService.MimeType.JSON);
}
