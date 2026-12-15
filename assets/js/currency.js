/**
 * ORION.DIGITAL — Invisible Automatic Geo-IP Currency Detection & Conversion
 * Base prices are denominated in USD ($).
 * Silently detects the visitor's country via public IP, fetches/caches USD exchange
 * rates for up to 24 hours, and converts monetary values without any visible UI controls.
 * Falls back cleanly to USD ($) if detection or conversion is unavailable.
 */
(function (global) {
  "use strict";

  var GEO_CACHE_KEY = "orion_geo_currency_v2";
  var RATES_CACHE_KEY = "orion_usd_rates_24h_v1";
  var RATES_TTL_MS = 24 * 60 * 60 * 1000;

  var CURRENCIES = {
    USD: { code: "USD", symbol: "$", name: "United States Dollar" },
    GBP: { code: "GBP", symbol: "£", name: "British Pound" },
    EUR: { code: "EUR", symbol: "€", name: "Euro" },
    AUD: { code: "AUD", symbol: "A$", name: "Australian Dollar" },
    NZD: { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar" },
    AED: { code: "AED", symbol: "AED ", name: "UAE Dirham" },
    SAR: { code: "SAR", symbol: "SAR ", name: "Saudi Riyal" },
    OMR: { code: "OMR", symbol: "OMR ", name: "Omani Rial" },
    INR: { code: "INR", symbol: "₹", name: "Indian Rupee" },
    CAD: { code: "CAD", symbol: "CA$", name: "Canadian Dollar" },
    SGD: { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
    HKD: { code: "HKD", symbol: "HK$", name: "Hong Kong Dollar" },
  };

  var liveRates = null;
  var geoInFlight = false;
  var ratesInFlight = false;
  var detectedCode = null;

  var state = {
    code: "USD",
    symbol: "$",
    name: "United States Dollar",
    rate: 1,
    ready: false,
  };

  function resolveSymbol(upper) {
    if (CURRENCIES[upper]) return CURRENCIES[upper].symbol;
    try {
      var parts = new Intl.NumberFormat("en", { style: "currency", currency: upper }).formatToParts(1);
      var curPart = parts.find(function (p) { return p.type === "currency"; });
      var sym = curPart ? curPart.value : upper + " ";
      if (/^[A-Za-z]{2,}$/.test(sym)) sym = sym + " ";
      return sym;
    } catch (e) {
      return upper + " ";
    }
  }

  function ensureCurrencyEntry(code, nameOverride) {
    var upper = (code || "").toUpperCase();
    if (!/^[A-Z]{3}$/.test(upper)) return null;
    if (!CURRENCIES[upper]) {
      CURRENCIES[upper] = {
        code: upper,
        symbol: resolveSymbol(upper),
        name: nameOverride || upper,
      };
    }
    return CURRENCIES[upper];
  }

  function readCachedRates() {
    try {
      var raw = window.localStorage.getItem(RATES_CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.rates &&
        typeof parsed.ts === "number" &&
        Date.now() - parsed.ts < RATES_TTL_MS
      ) {
        return parsed.rates;
      }
    } catch (e) {}
    return null;
  }

  function writeCachedRates(rates) {
    try {
      window.localStorage.setItem(
        RATES_CACHE_KEY,
        JSON.stringify({ ts: Date.now(), rates: rates })
      );
    } catch (e) {}
  }

  function readSessionGeo() {
    try {
      var raw = window.sessionStorage.getItem(GEO_CACHE_KEY);
      if (raw && /^[A-Z]{3}$/.test(raw)) return raw;
    } catch (e) {}
    return null;
  }

  function writeSessionGeo(code) {
    try {
      window.sessionStorage.setItem(GEO_CACHE_KEY, code);
    } catch (e) {}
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

  function applyCurrency(code, nameOverride) {
    var upper = (code || "USD").toUpperCase();
    var entry = ensureCurrencyEntry(upper, nameOverride) || CURRENCIES.USD;
    var rate = upper === "USD" ? 1 : liveRates && liveRates[upper];

    // Fall back to USD if conversion rate is unavailable for non-USD target
    if (upper !== "USD" && (!rate || !isFinite(Number(rate)) || Number(rate) <= 0)) {
      entry = CURRENCIES.USD;
      rate = 1;
    }

    state.code = entry.code;
    state.symbol = entry.symbol;
    state.name = entry.name;
    state.rate = Number(rate) || 1;
    state.ready = true;

    applyToDom();
  }

  function applyToDom() {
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
        "* Prices are displayed in " +
        state.code +
        " for convenience. Final pricing depends on project scope, requirements and agreed deliverables. Advertising budgets, hosting, domains and third-party tools are billed separately.";
    });

    try {
      document.dispatchEvent(new CustomEvent("orion:currency-ready", { detail: state }));
    } catch (e) {}
  }

  function maybeFinalize() {
    if (detectedCode && (detectedCode === "USD" || liveRates)) {
      applyCurrency(detectedCode);
    }
  }

  function fetchRates() {
    var cached = readCachedRates();
    if (cached) {
      liveRates = cached;
      maybeFinalize();
      return;
    }
    if (ratesInFlight) return;
    ratesInFlight = true;

    fetch("https://open.er-api.com/v6/latest/USD")
      .then(function (r) {
        if (!r.ok) throw new Error("rates-http");
        return r.json();
      })
      .then(function (data) {
        ratesInFlight = false;
        if (data && data.rates) {
          liveRates = data.rates;
          writeCachedRates(liveRates);
          maybeFinalize();
        }
      })
      .catch(function () {
        ratesInFlight = false;
      });
  }

  function detectVisitorCurrency() {
    var sessionCode = readSessionGeo();
    if (sessionCode) {
      detectedCode = sessionCode;
      maybeFinalize();
      return;
    }
    if (geoInFlight) return;
    geoInFlight = true;

    fetch("https://ipapi.co/json/")
      .then(function (r) {
        if (!r.ok) throw new Error("ipapi-http");
        return r.json();
      })
      .then(function (d) {
        if (d && d.currency && /^[A-Z]{3}$/i.test(d.currency)) {
          geoInFlight = false;
          var code = d.currency.toUpperCase();
          ensureCurrencyEntry(code, d.currency_name);
          writeSessionGeo(code);
          detectedCode = code;
          maybeFinalize();
        } else {
          throw new Error("ipapi-empty");
        }
      })
      .catch(function () {
        fetch("https://ipwho.is/")
          .then(function (r) {
            if (!r.ok) throw new Error("ipwhois-http");
            return r.json();
          })
          .then(function (d) {
            geoInFlight = false;
            if (d && d.success !== false && d.currency && d.currency.code) {
              var code = String(d.currency.code).toUpperCase();
              ensureCurrencyEntry(code, d.currency.name);
              writeSessionGeo(code);
              detectedCode = code;
              maybeFinalize();
            }
          })
          .catch(function () {
            geoInFlight = false;
          });
      });
  }

  function initGlobalCurrency() {
    // Clean up legacy manual preference key if present from prior version
    try {
      window.localStorage.removeItem("orion_selected_currency_v1");
    } catch (e) {}

    liveRates = readCachedRates();
    var cachedGeo = readSessionGeo();
    if (cachedGeo && (cachedGeo === "USD" || liveRates)) {
      detectedCode = cachedGeo;
      applyCurrency(cachedGeo);
    } else {
      applyCurrency("USD");
    }

    fetchRates();
    detectVisitorCurrency();
  }

  global.ORION_CURRENCY = {
    getState: function () {
      return state;
    },
    getSupportedCurrencies: function () {
      return CURRENCIES;
    },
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
