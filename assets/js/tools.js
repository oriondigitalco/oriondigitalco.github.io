/**
 * ORION.DIGITAL — Interactive Dwell-Time & Lead Conversion Tools
 * 1. Digital Marketing ROI & Ad-Spend Calculator
 * 2. Instant On-Page SEO & Website Readiness Scorecard
 */
(function () {
  "use strict";

  function getCurSymbol() {
    if (window.ORION_CURRENCY && window.ORION_CURRENCY.getState) {
      return window.ORION_CURRENCY.getState().symbol || "NZ$";
    }
    return "NZ$";
  }

  function formatMoney(nzdVal) {
    if (window.ORION_CURRENCY && window.ORION_CURRENCY.formatPrice) {
      return window.ORION_CURRENCY.formatPrice(nzdVal);
    }
    return getCurSymbol() + Math.round(nzdVal).toLocaleString();
  }

  function initRoiCalculator() {
    var spendInput = document.getElementById("roi-spend");
    var cpcInput = document.getElementById("roi-cpc");
    var convInput = document.getElementById("roi-conv");
    var aovInput = document.getElementById("roi-aov");
    if (!spendInput || !cpcInput || !convInput || !aovInput) return;

    var spendVal = document.getElementById("roi-spend-val");
    var cpcVal = document.getElementById("roi-cpc-val");
    var convVal = document.getElementById("roi-conv-val");
    var aovVal = document.getElementById("roi-aov-val");

    var outClicks = document.getElementById("roi-clicks");
    var outLeads = document.getElementById("roi-leads");
    var outRevenue = document.getElementById("roi-revenue");
    var outRoas = document.getElementById("roi-roas");
    var ctaBtn = document.getElementById("roi-cta");

    function compute() {
      var spend = Number(spendInput.value) || 2000;
      var cpc = Number(cpcInput.value) || 1.8;
      var conv = Number(convInput.value) || 4.5;
      var aov = Number(aovInput.value) || 450;

      var clicks = Math.round(spend / cpc);
      var leads = Math.max(1, Math.round(clicks * (conv / 100)));
      var revenue = Math.round(leads * aov);
      var roas = spend > 0 ? (revenue / spend).toFixed(1) : "0.0";

      if (spendVal) spendVal.textContent = formatMoney(spend);
      if (cpcVal) cpcVal.textContent = getCurSymbol() + (window.ORION_CURRENCY ? (cpc * (window.ORION_CURRENCY.getState().rate || 1)).toFixed(2) : cpc.toFixed(2));
      if (convVal) convVal.textContent = conv.toFixed(1) + "%";
      if (aovVal) aovVal.textContent = formatMoney(aov);

      if (outClicks) outClicks.textContent = clicks.toLocaleString();
      if (outLeads) outLeads.textContent = leads.toLocaleString();
      if (outRevenue) outRevenue.textContent = formatMoney(revenue);
      if (outRoas) outRoas.textContent = roas + "x";
    }

    [spendInput, cpcInput, convInput, aovInput].forEach(function (inp) {
      inp.addEventListener("input", compute);
    });
    document.addEventListener("orion:currency-ready", compute);

    if (ctaBtn) {
      ctaBtn.addEventListener("click", function () {
        var serviceSelect = document.getElementById("enquiry-service");
        var descEl = document.getElementById("enquiry-description");
        if (serviceSelect) {
          Array.from(serviceSelect.options).forEach(function (opt) {
            if (opt.value.toLowerCase().indexOf("google ads") !== -1) serviceSelect.value = opt.value;
          });
        }
        if (descEl) {
          descEl.value =
            "Monthly ad spend target: " +
            formatMoney(Number(spendInput.value)) +
            " | Projected ROAS: " +
            (outRoas ? outRoas.textContent : "") +
            ". Looking to scale paid acquisition in New Zealand / globally.";
        }
      });
    }

    compute();
  }

  function initSeoScorecard() {
    var list = document.getElementById("seo-scorecard-list");
    if (!list) return;
    var checks = list.querySelectorAll('input[type="checkbox"]');
    var scoreEl = document.getElementById("seo-score-val");
    var tierEl = document.getElementById("seo-score-tier");
    var ctaBtn = document.getElementById("seo-score-cta");

    function updateScore() {
      var total = checks.length;
      var passed = 0;
      var missing = [];
      checks.forEach(function (cb) {
        if (cb.checked) passed++;
        else missing.push(cb.getAttribute("data-label") || cb.value);
      });
      var pct = total > 0 ? Math.round((passed / total) * 100) : 0;
      if (scoreEl) scoreEl.textContent = pct + "%";
      if (tierEl) {
        if (pct >= 85) tierEl.textContent = "Authority Grade — Ready to Scale";
        else if (pct >= 50) tierEl.textContent = "Growth Ready — Technical Gaps Remaining";
        else tierEl.textContent = "Needs Foundation — High Upside Opportunity";
      }
      return missing;
    }

    checks.forEach(function (cb) {
      cb.addEventListener("change", updateScore);
    });

    if (ctaBtn) {
      ctaBtn.addEventListener("click", function () {
        var missing = updateScore();
        var serviceSelect = document.getElementById("enquiry-service");
        var descEl = document.getElementById("enquiry-description");
        if (serviceSelect) {
          Array.from(serviceSelect.options).forEach(function (opt) {
            if (opt.value.toLowerCase().indexOf("seo optimisation") !== -1) serviceSelect.value = opt.value;
          });
        }
        if (descEl) {
          descEl.value =
            "Current SEO Readiness Score: " +
            (scoreEl ? scoreEl.textContent : "0%") +
            ". Priority gaps to fix: " +
            (missing.length ? missing.slice(0, 4).join(", ") : "Full technical & entity SEO growth audit.");
        }
      });
    }

    updateScore();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initRoiCalculator();
    initSeoScorecard();
  });
})();
