/**
 * Google Apps Script Web App for ATHAR R&D profile submissions.
 *
 * IMPORTANT: create this script from the spreadsheet itself:
 *   Open the Google Sheet -> Extensions -> Apps Script.
 * This makes the script bound to that sheet, so it cannot write to the wrong one.
 *
 * Setup:
 * 1. Paste this code, save.
 * 2. Run setup() once (approve permissions).
 * 3. Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web app URL and set it as GitHub repo secret: VITE_SUBMIT_URL
 * 5. After any code change: Manage deployments -> Edit -> Version: New version -> Deploy.
 */

// Used only if the script ever runs outside a bound spreadsheet.
const FALLBACK_SHEET_ID = '1ys784Frpxgh1G3Hx3zzQp9_-sB_7niPSqdv2UdNF1rI';

function setup() {
  const sheet = getSheet_();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'submitted_at',
      'id',
      'name',
      'phone',
      'major',
      'year',
      'primary_direction',
      'secondary_direction',
      'basis',
      'commitment',
      'hours_per_week',
      'competitions',
      'learn_complementary',
      'single_direction',
      'interest_summary',
      'skills',
      'experience_types',
      'experience',
      'raw_json',
    ]);
  }
}

function doPost(e) {
  try {
    const sheet = getSheet_();
    setup();

    const body = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(body);

    const info = data.info || {};
    const dir = data.dir || {};
    const com = data.com || {};

    sheet.appendRow([
      data.date || new Date().toISOString(),
      data.id || '',
      info.name || '',
      info.phone || '',
      info.major || '',
      info.year || '',
      dir.p || '',
      dir.s || '',
      dir.b ?? '',
      com.c ?? '',
      com.h ?? '',
      com.m ?? '',
      com.l ?? '',
      com.o ?? '',
      (data.interestSummary || []).join(' | '),
      (data.skillTags || []).join(' | '),
      (data.types || []).join(' | '),
      (data.experienceSummary || []).join(' | '),
      body,
    ]);

    return ContentService.createTextOutput(JSON.stringify({
      ok: true,
      spreadsheet: sheet.getParent().getName(),
      spreadsheetUrl: sheet.getParent().getUrl(),
      sheet: sheet.getName(),
      row: sheet.getLastRow(),
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  try {
    const sheet = getSheet_();
    const lastRow = sheet.getLastRow();
    const meta = {
      ok: true,
      spreadsheet: sheet.getParent().getName(),
      spreadsheetUrl: sheet.getParent().getUrl(),
      sheet: sheet.getName(),
      submissions: [],
    };

    if (lastRow < 2) {
      return ContentService.createTextOutput(JSON.stringify(meta))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // raw_json is column 19 (1-based)
    const values = sheet.getRange(2, 19, lastRow - 1, 1).getValues();
    for (let i = 0; i < values.length; i++) {
      const raw = values[i][0];
      if (!raw) continue;
      try {
        meta.submissions.push(JSON.parse(String(raw)));
      } catch (err) {
        // skip malformed rows
      }
    }

    return ContentService.createTextOutput(JSON.stringify(meta))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err), submissions: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(FALLBACK_SHEET_ID);
  const named = ss.getSheetByName('Submissions');
  return named || ss.getSheets()[0];
}
