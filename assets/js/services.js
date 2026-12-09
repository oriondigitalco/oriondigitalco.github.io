/**
 * ORION.DIGITAL — Services Marketplace, Search, Filtering & Package Switcher
 */
(function () {
  "use strict";

  var cfg = window.ORION_CONFIG || {};
  var services = window.ORION_SERVICES || [];
  var categories = window.ORION_SERVICE_CATEGORIES || [];
  var rootPrefix = document.body.getAttribute("data-root-prefix") || "./";

  function resolvePath(rel) {
    if (!rel) return "";
    if (/^https?:\/\//i.test(rel)) return rel;
    return rootPrefix + rel.replace(/^\.?\//, "");
  }

  function initMarketplace() {
    var grid = document.getElementById("services-grid");
    var filterWrap = document.getElementById("service-filters");
    var searchInput = document.getElementById("service-search");
    var countEl = document.getElementById("services-count");
    var emptyEl = document.getElementById("services-empty");
    if (!grid || !filterWrap) return;

    var activeCategory = "All Services";
    var searchQuery = "";

    function renderFilters() {
      filterWrap.textContent = "";
      categories.forEach(function (cat) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "filter-pill" + (cat === activeCategory ? " is-active" : "");
        btn.textContent = cat;
        btn.setAttribute("aria-pressed", cat === activeCategory ? "true" : "false");
        btn.addEventListener("click", function () {
          activeCategory = cat;
          renderFilters();
          renderCards();
        });
        filterWrap.appendChild(btn);
      });
    }

    function renderCards() {
      var q = searchQuery.trim().toLowerCase();
      var filtered = services.filter(function (s) {
        var catMatch =
          activeCategory === "All Services" ||
          s.category === activeCategory ||
          (Array.isArray(s.categories) && s.categories.indexOf(activeCategory) !== -1);
        var textMatch =
          !q ||
          s.title.toLowerCase().indexOf(q) !== -1 ||
          s.shortDescription.toLowerCase().indexOf(q) !== -1 ||
          s.category.toLowerCase().indexOf(q) !== -1;
        return catMatch && textMatch;
      });

      grid.textContent = "";
      if (countEl) countEl.textContent = "Showing " + filtered.length + " of " + services.length + " services";
      if (emptyEl) emptyEl.hidden = filtered.length > 0;

      var fiverrGigs = cfg.fiverrGigs || {};

      filtered.forEach(function (s) {
        var card = document.createElement("article");
        card.className = "service-card";

        var media = document.createElement("div");
        media.className = "service-card__media";
        var img = document.createElement("img");
        img.src = resolvePath(s.thumbnail);
        img.alt = s.title + " — ORION.DIGITAL New Zealand Service";
        img.width = 800;
        img.height = 500;
        img.loading = "lazy";
        media.appendChild(img);

        var body = document.createElement("div");
        body.className = "service-card__body";

        var meta = document.createElement("div");
        meta.className = "service-card__meta";
        var catSpan = document.createElement("span");
        catSpan.textContent = s.category;
        var delivSpan = document.createElement("span");
        delivSpan.textContent = s.deliveryTime;
        meta.appendChild(catSpan);
        meta.appendChild(delivSpan);

        var title = document.createElement("h3");
        title.className = "service-card__title";
        title.textContent = s.title;

        var desc = document.createElement("p");
        desc.className = "service-card__desc";
        desc.textContent = s.shortDescription;

        var priceRow = document.createElement("div");
        priceRow.className = "service-card__price-row";
        var priceLabel = document.createElement("span");
        priceLabel.className = "eyebrow";
        priceLabel.textContent = "Starting at";
        var priceVal = document.createElement("span");
        priceVal.className = "service-card__price";
        priceVal.setAttribute("data-price-nzd", String(s.startingPrice));
        priceVal.setAttribute("data-price-suffix", "*");
        priceVal.textContent =
          (window.ORION_CURRENCY ? window.ORION_CURRENCY.formatPrice(s.startingPrice) : (cfg.currencySymbol || "NZ$") + s.startingPrice) + "*";
        priceRow.appendChild(priceLabel);
        priceRow.appendChild(priceVal);

        var actions = document.createElement("div");
        actions.className = "service-card__actions";

        var detailsLink = document.createElement("a");
        detailsLink.className = "btn btn--sm btn--outline-light";
        detailsLink.href = resolvePath("services/" + s.slug + ".html");
        detailsLink.textContent = "View Details";

        var pkgBtn = document.createElement("button");
        pkgBtn.type = "button";
        pkgBtn.className = "btn btn--sm btn--outline-light";
        pkgBtn.setAttribute("data-open-packages", s.slug);
        pkgBtn.textContent = "View Packages";

        var enquireLink = document.createElement("a");
        enquireLink.className = "btn btn--sm btn--primary-light btn--full";
        enquireLink.href = resolvePath("contact.html") + "?service=" + encodeURIComponent(s.title);
        enquireLink.textContent = "Order / Enquire";

        actions.appendChild(detailsLink);
        actions.appendChild(pkgBtn);
        actions.appendChild(enquireLink);

        var fiverrUrl = typeof fiverrGigs[s.slug] === "string" ? fiverrGigs[s.slug].trim() : "";
        if (fiverrUrl) {
          var fiverrLink = document.createElement("a");
          fiverrLink.className = "btn btn--sm btn--outline-light btn--full";
          fiverrLink.href = fiverrUrl;
          fiverrLink.target = "_blank";
          fiverrLink.rel = "noopener noreferrer";
          fiverrLink.textContent = "Order via Fiverr";
          actions.appendChild(fiverrLink);
        }

        body.appendChild(meta);
        body.appendChild(title);
        body.appendChild(desc);
        body.appendChild(priceRow);
        body.appendChild(actions);

        card.appendChild(media);
        card.appendChild(body);
        grid.appendChild(card);
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value;
        renderCards();
      });
    }

    renderFilters();
    renderCards();
  }

  function initServiceDetailControls() {
    var switcher = document.querySelector("[data-pkg-switcher]");
    if (switcher) {
      var tabs = switcher.querySelectorAll("[data-pkg-tab]");
      var panels = document.querySelectorAll("[data-pkg-panel]");
      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          var target = tab.getAttribute("data-pkg-tab");
          tabs.forEach(function (t) {
            var active = t === tab;
            t.classList.toggle("is-active", active);
            t.setAttribute("aria-selected", active ? "true" : "false");
          });
          panels.forEach(function (panel) {
            panel.classList.toggle("package-card--featured", panel.getAttribute("data-pkg-panel") === target);
          });
        });
      });
    }

    var fiverrBtn = document.querySelector("[data-service-fiverr]");
    if (fiverrBtn) {
      var slug = fiverrBtn.getAttribute("data-service-fiverr");
      var url = cfg.fiverrGigs && cfg.fiverrGigs[slug] ? cfg.fiverrGigs[slug].trim() : "";
      if (url) {
        fiverrBtn.href = url;
        fiverrBtn.hidden = false;
      } else {
        fiverrBtn.hidden = true;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMarketplace();
    initServiceDetailControls();
  });
})();
