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
    function runExtraction() {
      try {
        var table = document.querySelector("table.table-bordered") || 
                    document.querySelector("table.table");
        console.log("Extracting case data from portal table:", table);
        if (table) {
          var extracted = {};
          var cells = table.querySelectorAll("td");
          for (var i = 0; i < cells.length - 1; i += 2) {
            var label = cells[i].textContent.trim();
            var value = cells[i+1].textContent.trim();
            
            if (label === "Diary Number") extracted.diaryNo = value;
            else if (label === "Registration Date") extracted.registrationDate = value;
            else if (label === "Category") extracted.category = value;
            else if (label === "Party Detail") extracted.petitioner = value;
            else if (label === "Advocate Name") extracted.advocate = value;
            else if (label === "District") extracted.district = value;
            else if (label === "Respondent Advocate Name") extracted.respondentAdvocate = value;
            else if (label === "List Type") extracted.listType = value;
            else if (label === "Status") extracted.status = value;
            else if (label === "Final Order Uploaded On") extracted.finalOrderUploadedOn = value;
            else if (label === "CNR No") extracted.cnrNo = value;
            else if (label === "Next Date") extracted.nextHearingDate = value;
            else if (label === "Court Room") extracted.courtRoom = value;
          }
          
          if (extracted.petitioner && extracted.petitioner.indexOf(" Vs ") >= 0) {
            var parts = extracted.petitioner.split(" Vs ");
            extracted.petitioner = parts[0].trim();
            extracted.respondent = parts[1].trim();
          }

          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: "phhc-extract-result", data: extracted }));
          }
          return true;
        }
        return false;
      } catch(e) { 
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: "phhc-extract-error", error: e.toString() }));
        }
        return true;
      }
    }

    var attempts = 0;
    var maxAttempts = 20;
    var interval = setInterval(function() {
      attempts++;
      if (runExtraction() || attempts >= maxAttempts) {
        clearInterval(interval);
      }
    }, 500);
  })(); true;`;
}
