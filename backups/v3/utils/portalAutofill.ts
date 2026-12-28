export interface AutofillCaseData {
  caseType?: string;
  caseNo?: string;
  year?: string;
}

/**
 * Generates an on-device WebView script that fills and commits only the
 * Case No, Year, and Case Type form fields on new.phhc.gov.in.
 * It intentionally does NOT submit the form, click Search, or interact with
 * any verification/anti-bot elements.
 */
export const PHHC_STATUS_CHECK_SCRIPT = `(function() {
  var statusEls = Array.prototype.slice.call(document.querySelectorAll('*'));
  var statusEl = statusEls.find(function(el) {
    var txt = (el.textContent || '').trim();
    return txt.length > 5 && txt.length < 150 && 
           (txt.toUpperCase().includes('DISPOSED') || txt.toUpperCase().includes('STATUS:'));
  });

  if (statusEl && window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'phhc-status-result',
      statusText: statusEl.textContent
    }));
  }
})(); true;`;

export function buildPhhcAutofillScript(data: AutofillCaseData): string {
  const payload = JSON.stringify({
    caseType: (data.caseType || '').trim().toUpperCase(),
    caseNo: (data.caseNo || '').trim(),
    year: (data.year || '').trim(),
  });

  return `(function() {
  try {
    var d = ${payload};
    var filled = [];
    var missed = [];

    function report() {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'phhc-autofill-result',
          filled: filled,
          missed: missed
        }));
      }
    }

    function clickSearch() {
      var buttons = Array.prototype.slice.call(document.querySelectorAll('button, input[type="button"], input[type="submit"]'));
      var searchBtn = buttons.find(function(el) {
        var txt = (el.textContent || el.value || '').toLowerCase();
        return txt.indexOf('search') !== -1 || txt.indexOf('submit') !== -1;
      });
      if (searchBtn) {
        fireMouseClick(searchBtn);
        filled.push('Search');
      } else {
        missed.push('Search');
      }
      report();
    }

    function setNativeValue(el, value) {
      var proto = el.tagName === 'SELECT'
        ? window.HTMLSelectElement.prototype
        : window.HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && typeof desc.set === 'function') {
        desc.set.call(el, value);
      } else {
        el.value = value;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function fireMouseClick(el) {
      var opts = { bubbles: true, cancelable: true, view: window };
      if (typeof PointerEvent === 'function') {
        el.dispatchEvent(new PointerEvent('pointerdown', opts));
      }
      el.dispatchEvent(new MouseEvent('mousedown', opts));
      if (typeof PointerEvent === 'function') {
        el.dispatchEvent(new PointerEvent('pointerup', opts));
      }
      el.dispatchEvent(new MouseEvent('mouseup', opts));
      el.dispatchEvent(new MouseEvent('click', opts));
    }

    function fireEnter(el) {
      var opts = {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      };
      el.dispatchEvent(new KeyboardEvent('keydown', opts));
      el.dispatchEvent(new KeyboardEvent('keypress', opts));
      el.dispatchEvent(new KeyboardEvent('keyup', opts));
    }

    function getLabelText(el) {
      if (el.id) {
        var lbl = document.querySelector('label[for="' + el.id.replace(/"/g, '') + '"]');
        if (lbl && lbl.textContent) return lbl.textContent;
      }
      var parent = el.closest('div, fieldset, form');
      if (parent) {
        var nearLbl = parent.querySelector('label');
        if (nearLbl && nearLbl.textContent) return nearLbl.textContent;
      }
      return '';
    }

    function normalizeCode(str) {
      return (str || '').trim().toUpperCase();
    }

    // Score match strictly so e.g. CWP does not accidentally select CWP-PIL.
    function caseTypeMatchScore(text, val, code) {
      if (!code) return 0;
      var t = normalizeCode(text);
      var v = normalizeCode(val);
      if (v === code || t === code) return 4;
      if (t.indexOf(code + ' -') === 0 || t.indexOf(code + ' –') === 0 || t.indexOf(code + ' (') === 0 || t.indexOf(code + '(') === 0) return 3;
      if (t.indexOf(code + ' ') === 0 || v.indexOf(code + ' ') === 0) return 3;
      if (code.indexOf('-') !== -1 && t.indexOf(code) === 0) return 2;
      // Avoid matching CWP-PIL / CWP-COM when code is CWP
      if (t.indexOf(code + '-') === 0) return 0;
      if (t.indexOf('(' + code + ')') !== -1) return 2;
      return 0;
    }

    // 1. Fill Case No input
    if (d.caseNo) {
      var inputs = Array.prototype.slice.call(document.querySelectorAll('input'));
      var caseInput = inputs.find(function(el) {
        var type = (el.getAttribute('type') || 'text').toLowerCase();
        if (type === 'hidden' || type === 'submit' || type === 'button' || type === 'checkbox' || type === 'radio') return false;
        var ph = (el.getAttribute('placeholder') || '').toLowerCase();
        var nm = (el.getAttribute('name') || '').toLowerCase();
        var id = (el.id || '').toLowerCase();
        var lb = getLabelText(el).toLowerCase();
        return /case\\s*no/.test(ph) || /case.?no/.test(nm) || /case.?no/.test(id) || /case\\s*no/.test(lb);
      });
      if (caseInput) {
        setNativeValue(caseInput, d.caseNo);
        filled.push('Case No');
      } else {
        missed.push('Case No');
      }
    }

    // 2. Select Year dropdown
    if (d.year) {
      var selects = Array.prototype.slice.call(document.querySelectorAll('select'));
      var yearSelect = selects.find(function(sel) {
        var nm = (sel.getAttribute('name') || '').toLowerCase();
        var id = (sel.id || '').toLowerCase();
        var lb = getLabelText(sel).toLowerCase();
        var first = sel.options && sel.options[0] ? (sel.options[0].text || '').toLowerCase() : '';
        return /year/.test(nm) || /year/.test(id) || /year/.test(lb) || first.trim() === 'year';
      });
      if (yearSelect) {
        var yearOpt = Array.prototype.slice.call(yearSelect.options).find(function(o) {
          return (o.value || '').trim() === d.year || (o.text || '').trim() === d.year;
        });
        if (yearOpt) {
          setNativeValue(yearSelect, yearOpt.value);
          filled.push('Year');
        } else {
          missed.push('Year');
        }
      } else {
        missed.push('Year');
      }
    }

    // 3. Select & COMMIT Case Type (native <select> or React searchable combobox)
    if (!d.caseType) {
      report();
      return;
    }

    var allSelects = Array.prototype.slice.call(document.querySelectorAll('select'));
    var typeSelect = allSelects.find(function(sel) {
      var nm = (sel.getAttribute('name') || '').toLowerCase();
      var id = (sel.id || '').toLowerCase();
      var lb = getLabelText(sel).toLowerCase();
      var first = sel.options && sel.options[0] ? (sel.options[0].text || '').toLowerCase() : '';
      return /case.?type/.test(nm) || /case.?type/.test(id) || /case\\s*type/.test(lb) || first.indexOf('select') !== -1;
    });

    if (typeSelect) {
      var bestOpt = null;
      var bestScore = 0;
      Array.prototype.slice.call(typeSelect.options).forEach(function(o) {
        var s = caseTypeMatchScore(o.text, o.value, d.caseType);
        if (s > bestScore) {
          bestScore = s;
          bestOpt = o;
        }
      });
      if (bestOpt) {
        setNativeValue(typeSelect, bestOpt.value);
        filled.push('Case Type');
      } else {
        missed.push('Case Type');
      }
      report();
      return;
    }

    var combos = Array.prototype.slice.call(document.querySelectorAll('input[role="combobox"]'));
    var combo = combos.find(function(el) {
      var lb = getLabelText(el).toLowerCase();
      var id = (el.id || '').toLowerCase();
      var aria = (el.getAttribute('aria-label') || '').toLowerCase();
      return /case\\s*type/.test(lb) || /type/.test(id) || /case\\s*type/.test(aria);
    }) || (combos.length === 1 ? combos[0] : null);

    if (!combo) {
      missed.push('Case Type');
      report();
      return;
    }

    function openAndTypeCombo() {
      combo.focus();
      // Open menu in case the library requires a click on the control wrapper.
      var control = combo.closest('[class*="control"]') || combo.parentElement;
      if (control && combo.getAttribute('aria-expanded') !== 'true') {
        fireMouseClick(control);
      }
      setNativeValue(combo, d.caseType);
    }

    function findMatchingOption() {
      var optionEls = Array.prototype.slice.call(
        document.querySelectorAll('[role="option"], [id*="-option-"], [class*="-option"], [role="listbox"] li')
      ).filter(function(el) {
        var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        return !rect || (rect.width > 0 && rect.height > 0);
      });

      var bestEl = null;
      var bestScore = 0;
      optionEls.forEach(function(el) {
        var s = caseTypeMatchScore(el.textContent, el.getAttribute('data-value') || '', d.caseType);
        if (s > bestScore) {
          bestScore = s;
          bestEl = el;
        }
      });
      return bestEl;
    }

    function findHighlightedExactOption() {
      var activeId = combo.getAttribute('aria-activedescendant');
      if (activeId) {
        var activeEl = document.getElementById(activeId);
        if (activeEl && caseTypeMatchScore(activeEl.textContent, '', d.caseType) > 0) {
          return activeEl;
        }
      }
      var focused = document.querySelector('[role="option"][aria-selected="true"], [class*="option--is-focused"], [class*="option"][class*="focused"]');
      if (focused && caseTypeMatchScore(focused.textContent, '', d.caseType) > 0) {
        return focused;
      }
      return null;
    }

    openAndTypeCombo();

    var attempts = 0;
    function tryCommitSelection() {
      attempts += 1;
      var matchEl = findMatchingOption();
      if (matchEl) {
        fireMouseClick(matchEl);
        filled.push('Case Type');
        setTimeout(clickSearch, 200);
        return;
      }
      var hiEl = findHighlightedExactOption();
      if (hiEl) {
        fireMouseClick(hiEl);
        fireEnter(combo);
        filled.push('Case Type');
        setTimeout(clickSearch, 200);
        return;
      }
      if (attempts < 6) {
        setTimeout(tryCommitSelection, 140);
        return;
      }
      // Option list did not match strictly; leave highlighted text for one-tap manual pick.
      missed.push('Case Type (pick from highlighted list)');
      report();
    }

    setTimeout(tryCommitSelection, 160);


  } catch (err) {
    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'phhc-autofill-result',
        filled: [],
        missed: ['form'],
        error: String(err && err.message ? err.message : err)
      }));
    }
  }
})(); true;`;
}


