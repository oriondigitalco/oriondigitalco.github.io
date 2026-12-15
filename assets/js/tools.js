/**
 * ORION.DIGITAL — Interactive Dwell-Time & Lead Conversion Tools
 * 1. Digital Marketing ROI & Ad-Spend Calculator (USD Base + Global Currency Selector)
 * 2. Instant On-Page SEO & Website Readiness Scorecard
 */
(function () {
  "use strict";

  function getCurSymbol() {
    if (window.ORION_CURRENCY && window.ORION_CURRENCY.getState) {
      return window.ORION_CURRENCY.getState().symbol || "$";
    }
    return "$";
  }

  function formatMoney(usdVal) {
    if (window.ORION_CURRENCY && window.ORION_CURRENCY.formatPrice) {
      return window.ORION_CURRENCY.formatPrice(usdVal);
    }
    return getCurSymbol() + Math.round(usdVal).toLocaleString("en-US");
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
    var outSales = document.getElementById("roi-sales");
    var outRevenue = document.getElementById("roi-revenue");
    var outRoas = document.getElementById("roi-roas");
    var ctaBtn = document.getElementById("roi-cta");

    function compute() {
      var spend = Number(spendInput.value) || 1200;
      var cpc = Number(cpcInput.value) || 1.2;
      var conv = Number(convInput.value) || 4.5;
      var aov = Number(aovInput.value) || 300;
      var closeRate = 0.25; // Illustrative 25% lead-to-completed-sale benchmark

      var clicks = Math.round(spend / cpc);
      var leads = Math.max(1, Math.round(clicks * (conv / 100)));
      var completedSales = Math.max(1, Math.round(leads * closeRate));
      var revenue = Math.round(completedSales * aov);
      var roas = spend > 0 ? (revenue / spend).toFixed(1) : "0.0";

      var rate = window.ORION_CURRENCY ? window.ORION_CURRENCY.getState().rate || 1 : 1;

      if (spendVal) spendVal.textContent = formatMoney(spend);
      if (cpcVal) cpcVal.textContent = getCurSymbol() + (cpc * rate).toFixed(2);
      if (convVal) convVal.textContent = conv.toFixed(1) + "%";
      if (aovVal) aovVal.textContent = formatMoney(aov);

      if (outClicks) outClicks.textContent = clicks.toLocaleString("en-US");
      if (outLeads) outLeads.textContent = leads.toLocaleString("en-US");
      if (outSales) outSales.textContent = completedSales.toLocaleString("en-US");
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
            "Hypothetical monthly ad spend target: " +
            formatMoney(Number(spendInput.value)) +
            " | Est. leads: " +
            (outLeads ? outLeads.textContent : "") +
            " | Est. ROAS: " +
            (outRoas ? outRoas.textContent : "") +
            ". Looking to scale paid acquisition.";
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
