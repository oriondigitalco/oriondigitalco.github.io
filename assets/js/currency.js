/**
 * ORION.DIGITAL — Global Multi-Currency Selector & Conversion System
 * Base prices are denominated in USD ($).
 * Default international display currency is USD unless overridden by a country landing page
 * or a user's manual selection persisted in localStorage.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "orion_selected_currency_v1";
  var RATES_CACHE_KEY = "orion_usd_rates_v1";

  var CURRENCIES = {
    USD: { code: "USD", symbol: "$", name: "United States Dollar", decimals: 0 },
    GBP: { code: "GBP", symbol: "£", name: "British Pound", decimals: 0 },
    EUR: { code: "EUR", symbol: "€", name: "Euro", decimals: 0 },
    AUD: { code: "AUD", symbol: "A$", name: "Australian Dollar", decimals: 0 },
    NZD: { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar", decimals: 0 },
    AED: { code: "AED", symbol: "AED ", name: "UAE Dirham", decimals: 0 },
    SAR: { code: "SAR", symbol: "SAR ", name: "Saudi Riyal", decimals: 0 },
    OMR: { code: "OMR", symbol: "OMR ", name: "Omani Rial", decimals: 0 },
    INR: { code: "INR", symbol: "₹", name: "Indian Rupee", decimals: 0 },
    CAD: { code: "CAD", symbol: "CA$", name: "Canadian Dollar", decimals: 0 },
  };

  // Indicative conversion rates relative to 1 USD (updated live when open.er-api.com is reachable)
  var FALLBACK_RATES_FROM_USD = {
    USD: 1,
    GBP: 0.79,
    EUR: 0.92,
    AUD: 1.54,
    NZD: 1.69,
    AED: 3.67,
    SAR: 3.75,
    OMR: 0.385,
    INR: 84.5,
    CAD: 1.4,
  };

  var liveRates = null;

  var state = {
    code: "USD",
    symbol: "$",
    name: "United States Dollar",
    rate: 1,
    ready: false,
  };

  function getSavedCurrency() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && CURRENCIES[saved]) return saved;
    } catch (e) {}
    return null;
  }

  function saveCurrency(code) {
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch (e) {}
  }

  function getInitialCurrencyCode() {
    var saved = getSavedCurrency();
    if (saved) return saved;
    var pageDefault =
      document.body && document.body.getAttribute("data-default-currency");
    if (pageDefault && CURRENCIES[pageDefault.toUpperCase()]) {
      return pageDefault.toUpperCase();
    }
    return "USD";
  }

  function formatNumber(n) {
    try {
      return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
    } catch (e) {
      return String(n);
    }
  }

  function convertUsd(usdAmount) {
    var num = Number(usdAmount) || 0;
    if (state.code === "USD" || !state.rate || state.rate === 1) {
      return Math.round(num);
    }
    var raw = num * state.rate;
    if (raw >= 1000) return Math.round(raw / 10) * 10;
    if (raw >= 100) return Math.round(raw / 5) * 5;
    return Math.max(1, Math.round(raw));
  }

  function formatPrice(usdAmount) {
    return state.symbol + formatNumber(convertUsd(usdAmount));
  }

  function setCurrency(code, persist) {
    var upper = (code || "USD").toUpperCase();
    var meta = CURRENCIES[upper] || CURRENCIES.USD;
    var rate =
      (liveRates && liveRates[meta.code]) ||
      FALLBACK_RATES_FROM_USD[meta.code] ||
      1;

    state.code = meta.code;
    state.symbol = meta.symbol;
    state.name = meta.name;
    state.rate = Number(rate) || 1;
    state.ready = true;

    if (persist) saveCurrency(meta.code);
    applyToDom();
  }

  function applyToDom() {
    document.querySelectorAll("[data-currency-selector]").forEach(function (sel) {
      if (sel.value !== state.code) sel.value = state.code;
    });

    document.querySelectorAll("[data-price-usd]").forEach(function (el) {
      var usd = Number(el.getAttribute("data-price-usd"));
      if (!usd) return;
      var prefix = el.getAttribute("data-price-prefix") || "";
      var suffix = el.getAttribute("data-price-suffix") || "";
      el.textContent = prefix + formatPrice(usd) + suffix;
    });

    var budgetSelect = document.getElementById("enquiry-budget");
    if (budgetSelect) {
      var label = budgetSelect.previousElementSibling;
      if (label && label.classList && label.classList.contains("form-label")) {
        label.textContent = "Estimated Project Budget (" + state.code + ")";
      }
      var tiers = [
        { usd: 100, type: "under" },
        { min: 100, max: 300, type: "range" },
        { min: 300, max: 800, type: "range" },
        { usd: 800, type: "plus" },
      ];
      Array.from(budgetSelect.options).forEach(function (opt, idx) {
        var t = tiers[idx];
        if (!t) return;
        var text = "";
        if (t.type === "under") text = "Under " + formatPrice(t.usd);
        else if (t.type === "range") text = formatPrice(t.min) + " \u2013 " + formatPrice(t.max);
        else text = formatPrice(t.usd) + "+";
        opt.value = text;
        opt.textContent = text;
      });
    }

    document.querySelectorAll("[data-pricing-footnote]").forEach(function (el) {
      el.textContent =
        "* Prices are displayed in your selected currency (" +
        state.code +
        ") for convenience. Final pricing depends on project scope, requirements and agreed deliverables. Advertising budgets, hosting, domains and third-party tools are billed separately.";
    });

    try {
      document.dispatchEvent(new CustomEvent("orion:currency-ready", { detail: state }));
    } catch (e) {}
  }

  function bindSelectors() {
    document.querySelectorAll("[data-currency-selector]").forEach(function (sel) {
      if (sel.options.length === 0) {
        Object.keys(CURRENCIES).forEach(function (code) {
          var opt = document.createElement("option");
          opt.value = code;
          opt.textContent = code + " (" + CURRENCIES[code].symbol.trim() + ")";
          sel.appendChild(opt);
        });
      }
      sel.value = state.code;
      if (!sel.getAttribute("data-currency-bound")) {
        sel.setAttribute("data-currency-bound", "1");
        sel.addEventListener("change", function () {
          setCurrency(sel.value, true);
        });
      }
    });
  }

  function fetchRates() {
    try {
      var cached = window.sessionStorage.getItem(RATES_CACHE_KEY);
      if (cached) {
        liveRates = JSON.parse(cached);
        setCurrency(state.code, false);
        return;
      }
    } catch (e) {}

    var timer = setTimeout(function () {}, 2500);
    fetch("https://open.er-api.com/v6/latest/USD")
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error("http");
        return r.json();
      })
      .then(function (data) {
        if (data && data.rates) {
          liveRates = data.rates;
          try {
            window.sessionStorage.setItem(RATES_CACHE_KEY, JSON.stringify(liveRates));
          } catch (e) {}
          setCurrency(state.code, false);
        }
      })
      .catch(function () {
        clearTimeout(timer);
      });
  }

  function initGlobalCurrency() {
    var initialCode = getInitialCurrencyCode();
    setCurrency(initialCode, false);
    bindSelectors();
    fetchRates();
  }

  global.ORION_CURRENCY = {
    getState: function () {
      return state;
    },
    getSupportedCurrencies: function () {
      return CURRENCIES;
    },
    setCurrency: setCurrency,
    formatPrice: formatPrice,
    convertUsd: convertUsd,
    applyToDom: applyToDom,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalCurrency);
  } else {
    initGlobalCurrency();
  }
})(typeof window !== "undefined" ? window : globalThis);
