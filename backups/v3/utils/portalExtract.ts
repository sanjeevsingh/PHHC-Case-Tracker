/**
 * Case data extracted from the official portal page, used to pre-fill
 * the CaseFormModal in edit mode.
 */
export interface ExtractedPortalCase {
  caseType?: string;
  caseNo?: string;
  year?: string;
  title?: string;
  petitioner?: string;
  respondent?: string;
  advocate?: string;
  diaryNo?: string;
  registrationDate?: string;
  category?: string;
  respondentAdvocate?: string;
  district?: string;
  listType?: string;
  finalOrderUploadedOn?: string;
  cnrNo?: string;
  nextHearingDate?: string;
  courtRoom?: string;
  status?: string;
  statusText?: string;
}

export function buildPhhcExtractionScript(): string {
  return `(function() {
    try {
      var allText = document.body.innerText || '';
      var lines = allText.split('\\n').map(function(l) { return l.trim(); }).filter(function(l) { return l.length > 0; });
      
      // Helper to find the table that contains the case details.
      // The portal's case details are within a table with class="table table-bordered mb-0"
      var table = document.querySelector('table.table-bordered');
      if (!table) {
        console.error('Case details table not found');
        return;
      }
      
      // Get all cells (td) in the table
      var cells = table.querySelectorAll('td');
      var extracted = {};
      
      // Attempt to infer from page title or breadcrumbs if needed, 
      // but the case info is often in a header row or the page text
      var headerText = document.querySelector('h3, .card-title')?.textContent || '';
      var caseMatch = headerText.match(/([A-Z]+)\s*(\d+)\s*\/(\d+)/);
      if (caseMatch) {
          extracted.caseType = caseMatch[1];
          extracted.caseNo = caseMatch[2];
          extracted.year = caseMatch[3];
          extracted.title = headerText;
      }

      // [ <td>LABEL</td>, <td>VALUE</td>, <td>LABEL</td>, <td>VALUE</td> ]
      // We can iterate through the cells in pairs.
      for (var i = 0; i < cells.length - 1; i += 2) {
        var label = cells[i].textContent.trim();
        var value = cells[i+1].textContent.trim();
        
        console.log('Mapping:', label, '->', value);
        
        if (label === 'Diary Number') extracted.diaryNo = value;
        else if (label === 'Registration Date') extracted.registrationDate = value;
        else if (label === 'Category') extracted.category = value;
        else if (label === 'Party Detail') extracted.petitioner = value; // Needs splitting
        else if (label === 'Advocate Name') extracted.advocate = value;
        else if (label === 'District') extracted.district = value;
        else if (label === 'Respondent Advocate Name') extracted.respondentAdvocate = value;
        else if (label === 'List Type') extracted.listType = value;
        else if (label === 'Status') extracted.status = value;
        else if (label === 'Final Order Uploaded On') extracted.finalOrderUploadedOn = value;
        else if (label === 'CNR No') extracted.cnrNo = value;
        else if (label === 'Next Date') extracted.nextHearingDate = value;
      }

      // Special handling for Party Detail
      if (extracted.petitioner && extracted.petitioner.indexOf(' Vs ') >= 0) {
        var parts = extracted.petitioner.split(' Vs ');
        extracted.petitioner = parts[0].trim();
        extracted.respondent = parts[1].trim();
      }

      
      if (extracted.petitioner && extracted.petitioner.indexOf(' Vs ') >= 0) {
        var parts = extracted.petitioner.split(' Vs ');
        extracted.petitioner = parts[0].trim();
        extracted.respondent = parts[1].trim();
      }

      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'phhc-extract-result', data: extracted }));
    } catch(e) { console.error(e); }
  })(); true;`;
}
