/**
 * ORION.DIGITAL — Automatic Visitor Country & Currency Localization
 * Base prices are stored in NZD. Detects visitor country via Geo-IP (cached in sessionStorage)
 * with timezone/locale fallback, converts using live NZD exchange rates (with offline fallback),
 * and updates all price elements, modals, dropdowns, and budget options cleanly.
 */
(function (global) {
  "use strict";

  var CACHE_KEY = "orion_visitor_currency_v1";

  var COUNTRY_TO_CURRENCY = {
    NZ: { code: "NZD", symbol: "NZ$", name: "New Zealand Dollar" },
    AU: { code: "AUD", symbol: "A$", name: "Australian Dollar" },
    US: { code: "USD", symbol: "US$", name: "US Dollar" },
    IN: { code: "INR", symbol: "₹", name: "Indian Rupee" },
    GB: { code: "GBP", symbol: "£", name: "British Pound" },
    UK: { code: "GBP", symbol: "£", name: "British Pound" },
    CA: { code: "CAD", symbol: "CA$", name: "Canadian Dollar" },
    AE: { code: "AED", symbol: "AED ", name: "UAE Dirham" },
    SA: { code: "SAR", symbol: "SAR ", name: "Saudi Riyal" },
    SG: { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
    MY: { code: "MYR", symbol: "RM", name: "Malaysian Ringgit" },
    JP: { code: "JPY", symbol: "¥", name: "Japanese Yen" },
    CH: { code: "CHF", symbol: "CHF ", name: "Swiss Franc" },
    ZA: { code: "ZAR", symbol: "R", name: "South African Rand" },
    PK: { code: "PKR", symbol: "Rs ", name: "Pakistani Rupee" },
    BD: { code: "BDT", symbol: "৳", name: "Bangladeshi Taka" },
    DE: { code: "EUR", symbol: "€", name: "Euro" },
    FR: { code: "EUR", symbol: "€", name: "Euro" },
    IT: { code: "EUR", symbol: "€", name: "Euro" },
    ES: { code: "EUR", symbol: "€", name: "Euro" },
    NL: { code: "EUR", symbol: "€", name: "Euro" },
    IE: { code: "EUR", symbol: "€", name: "Euro" },
    PT: { code: "EUR", symbol: "€", name: "Euro" },
    AT: { code: "EUR", symbol: "€", name: "Euro" },
    BE: { code: "EUR", symbol: "€", name: "Euro" },
    FI: { code: "EUR", symbol: "€", name: "Euro" },
  };

  var FALLBACK_RATES_FROM_NZD = {
    NZD: 1,
    USD: 0.59,
    AUD: 0.91,
    INR: 50,
    GBP: 0.46,
    EUR: 0.55,
    CAD: 0.83,
    AED: 2.17,
    SAR: 2.21,
    SGD: 0.79,
    MYR: 2.62,
    JPY: 90,
    CHF: 0.52,
    ZAR: 10.7,
    PKR: 164,
    BDT: 70,
  };

  var state = {
    countryCode: "NZ",
    code: "NZD",
    symbol: "NZ$",
    name: "New Zealand Dollar",
    rate: 1,
    ready: false,
  };

  function guessCountryFromBrowser() {
    try {
      var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
      if (tz.indexOf("auckland") !== -1 || tz.indexOf("pacific/chatham") !== -1) return "NZ";
      if (tz.indexOf("kolkata") !== -1 || tz.indexOf("calcutta") !== -1) return "IN";
      if (tz.indexOf("sydney") !== -1 || tz.indexOf("melbourne") !== -1 || tz.indexOf("brisbane") !== -1 || tz.indexOf("perth") !== -1) return "AU";
      if (tz.indexOf("london") !== -1) return "GB";
      if (tz.indexOf("dubai") !== -1) return "AE";
      if (tz.indexOf("riyadh") !== -1) return "SA";
      if (tz.indexOf("singapore") !== -1) return "SG";
      if (tz.indexOf("kuala_lumpur") !== -1) return "MY";
      if (tz.indexOf("tokyo") !== -1) return "JP";
      if (tz.indexOf("karachi") !== -1) return "PK";
      if (tz.indexOf("dhaka") !== -1) return "BD";
      if (tz.indexOf("toronto") !== -1 || tz.indexOf("vancouver") !== -1) return "CA";
      if (tz.indexOf("america/") !== -1) return "US";
      if (tz.indexOf("europe/") !== -1) return "DE";
      var lang = (navigator.language || "").toUpperCase();
      var parts = lang.split("-");
      if (parts.length > 1 && COUNTRY_TO_CURRENCY[parts[1]]) return parts[1];
    } catch (e) {}
    return "NZ";
  }

  function formatNumber(n, code) {
    try {
      return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);
    } catch (e) {
      return String(n);
    }
  }

  function convertNzd(nzdAmount) {
    var num = Number(nzdAmount) || 0;
    if (state.code === "NZD" || !state.rate || state.rate === 1) {
      return Math.round(num);
    }
    var raw = num * state.rate;
    if (raw >= 1000) return Math.round(raw / 10) * 10;
    if (raw >= 100) return Math.round(raw / 5) * 5;
    return Math.max(1, Math.round(raw));
  }

  function formatPrice(nzdAmount) {
    var converted = convertNzd(nzdAmount);
    return state.symbol + formatNumber(converted, state.code);
  }

  function applyToDom() {
    document.querySelectorAll("[data-price-nzd]").forEach(function (el) {
      var nzd = Number(el.getAttribute("data-price-nzd"));
      if (!nzd) return;
      var prefix = el.getAttribute("data-price-prefix") || "";
      var suffix = el.getAttribute("data-price-suffix") || "";
      el.textContent = prefix + formatPrice(nzd) + suffix;
    });

    var budgetSelect = document.getElementById("enquiry-budget");
    if (budgetSelect) {
      var label = budgetSelect.previousElementSibling;
      if (label && label.classList && label.classList.contains("form-label")) {
        label.textContent = "Estimated Budget (" + state.code + ")";
      }
      var tiers = [
        { nzd: 100, type: "under" },
        { min: 100, max: 300, type: "range" },
        { min: 300, max: 800, type: "range" },
        { nzd: 800, type: "plus" },
      ];
      Array.from(budgetSelect.options).forEach(function (opt, idx) {
        var t = tiers[idx];
        if (!t) return;
        var text = "";
        if (t.type === "under") text = "Under " + formatPrice(t.nzd);
        else if (t.type === "range") text = formatPrice(t.min) + " \u2013 " + formatPrice(t.max);
        else text = formatPrice(t.nzd) + "+";
        opt.value = text;
        opt.textContent = text;
      });
    }

    document.querySelectorAll("[data-pricing-footnote]").forEach(function (el) {
      if (state.code === "NZD") {
        el.textContent =
          "* Starting rates are in New Zealand Dollars (NZ$). Prices adapt automatically to your local currency when browsing internationally. Custom scopes are confirmed in writing prior to kickoff. Paid advertising budgets, domain names, web hosting, and third-party tools are billed separately.";
      } else {
        el.textContent =
          "* Approximate rates displayed in " +
          state.name +
          " (" +
          state.code +
          ") based on live exchange rates from NZD. Custom scopes are confirmed in writing prior to kickoff. Paid advertising budgets, domain names, web hosting, and third-party tools are billed separately.";
      }
    });

    try {
      document.dispatchEvent(new CustomEvent("orion:currency-ready", { detail: state }));
    } catch (e) {}
  }

  function applyCurrencyMeta(countryCode, currencyCode, liveRates) {
    var cc = (countryCode || "NZ").toUpperCase();
    var mapped = COUNTRY_TO_CURRENCY[cc];
    var code = (currencyCode || (mapped && mapped.code) || "USD").toUpperCase();
    var rate =
      (liveRates && liveRates[code]) ||
      FALLBACK_RATES_FROM_NZD[code] ||
      FALLBACK_RATES_FROM_NZD.USD;

    if (!liveRates || (!liveRates[code] && !FALLBACK_RATES_FROM_NZD[code])) {
      code = mapped ? mapped.code : "USD";
      rate = FALLBACK_RATES_FROM_NZD[code] || FALLBACK_RATES_FROM_NZD.USD;
    }

    state.countryCode = cc;
    state.code = code;
    state.symbol = mapped && mapped.code === code ? mapped.symbol : code === "USD" ? "US$" : code + " ";
    state.name = mapped && mapped.code === code ? mapped.name : code;
    state.rate = Number(rate) || 1;
    state.ready = true;
  }

  function fetchWithTimeout(url, ms) {
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () {
        reject(new Error("timeout"));
      }, ms);
      fetch(url)
        .then(function (r) {
          clearTimeout(timer);
          if (!r.ok) throw new Error("http");
          return r.json();
        })
        .then(resolve)
        .catch(function (err) {
          clearTimeout(timer);
          reject(err);
        });
    });
  }

  function initVisitorCurrency() {
    try {
      var cached = window.sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && parsed.code && parsed.rate) {
          state.countryCode = parsed.countryCode || "NZ";
          state.code = parsed.code;
          state.symbol = parsed.symbol;
          state.name = parsed.name;
          state.rate = parsed.rate;
          state.ready = true;
          applyToDom();
          return;
        }
      }
    } catch (e) {}

    var fallbackCc = guessCountryFromBrowser();
    applyCurrencyMeta(fallbackCc, null, null);
    applyToDom();

    Promise.allSettled([
      fetchWithTimeout("https://ipapi.co/json/", 2500).catch(function () {
        return fetchWithTimeout("https://ipwho.is/", 2500);
      }),
      fetchWithTimeout("https://open.er-api.com/v6/latest/NZD", 2500),
    ]).then(function (results) {
      var geo = results[0].status === "fulfilled" ? results[0].value : null;
      var ratesData = results[1].status === "fulfilled" ? results[1].value : null;
      var cc = (geo && (geo.country_code || geo.country)) || fallbackCc;
      var cur = geo && (geo.currency && typeof geo.currency === "string" ? geo.currency : geo.currency && geo.currency.code);
      var rates = ratesData && ratesData.rates ? ratesData.rates : null;

      applyCurrencyMeta(cc, cur, rates);
      try {
        window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(state));
      } catch (e) {}
      applyToDom();
    });
  }

  global.ORION_CURRENCY = {
    getState: function () {
      return state;
    },
    formatPrice: formatPrice,
    convertNzd: convertNzd,
    applyToDom: applyToDom,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVisitorCurrency);
  } else {
    initVisitorCurrency();
  }
})(typeof window !== "undefined" ? window : globalThis);
