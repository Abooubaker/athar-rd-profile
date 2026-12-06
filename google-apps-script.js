/**
 * Google Apps Script Web App for Prisma Tech Profile submissions.
 *
 * Setup:
 * 1. Create a Google Sheet.
 * 2. Extensions -> Apps Script, paste this code, save.
 * 3. (Optional) Run setup() once to create headers.
 * 4. Deploy -> New deployment -> Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web app URL and set it as:
 *    - GitHub repo secret: VITE_SUBMIT_URL
 *    - or local .env: VITE_SUBMIT_URL=https://script.google.com/macros/s/.../exec
 *
 * The frontend sends a JSON payload as text/plain.
 */

const SHEET_NAME = 'Submissions';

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
    const admin = data.admin || {};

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

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, service: 'prisma-tech-profile' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}
