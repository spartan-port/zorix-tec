/**
 * Google Sheets receiver for the Sky Homes enquiry form.
 * Sheet row 1 headers (exact order):
 * Time | Name | Phone | Email | Configuration | Timeline | Floor | Room | Message | Source
 *
 * Deploy: Extensions -> Apps Script -> paste -> Deploy -> New deployment -> Web app
 *   Execute as: Me   |   Who has access: Anyone   -> copy the Web app URL.
 * After ANY edit to this file: Deploy -> Manage deployments -> edit -> New version.
 */
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.website) return out({ ok: true });              // honeypot: bots fill this, humans don't
    var clean = function (v, n) { return String(v == null ? '' : v).slice(0, n).replace(/^[=+\-@]/, "'$&"); }; // stops spreadsheet formula injection
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    sheet.appendRow([
      new Date(), clean(d.name, 80), clean(d.phone, 30), clean(d.email, 120),
      clean(d.configuration, 20), clean(d.timeline, 30), clean(d.floor, 20),
      clean(d.room, 60), clean(d.message, 500), clean(d.source, 60)
    ]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
