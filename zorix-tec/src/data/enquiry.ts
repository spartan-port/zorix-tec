/**
 * Enquiry form settings.
 * The Google Apps Script web-app URL is read from VITE_SHEETS_URL (see .env.example).
 * On Vercel: Project -> Settings -> Environment Variables -> add VITE_SHEETS_URL, then redeploy.
 */
const DEFAULT_SHEETS_URL = 'https://script.google.com/macros/library/d/1T_CoQsRNMNq8i0mZcJuRbhEQ8oWZDn2f8BEaf5mdYzZTnGpKP2wPe-Q9/1';
export const SHEETS_URL: string = import.meta.env.VITE_SHEETS_URL || DEFAULT_SHEETS_URL;

export const enquiryOptions = {
  configurations: ['3 BHK', '4 BHK'],
  timelines: ['Within 5 months', 'Within 1 year', 'Within 5 years'],
};
