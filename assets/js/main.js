/**
 * ORION.DIGITAL — Core Application Logic
 * Logo hydration, social links, testimonials auto-hide, mobile drawer,
 * interactive editorial/FAQ accordions, package modal, and static enquiry builder.
 */
(function () {
  "use strict";

  var cfg = window.ORION_CONFIG || {};
  var rootPrefix = document.body.getAttribute("data-root-prefix") || "./";

  function resolvePath(rel) {
    if (!rel) return "";
    if (/^https?:\/\//i.test(rel)) return rel;
    return rootPrefix + rel.replace(/^\.?\//, "");
  }

  function initBrandLogo() {
    if (!cfg.logoPath) return;
    document.querySelectorAll("[data-brand-logo]").forEach(function (el) {
      var img = document.createElement("img");
      img.className = "brand-logo-img";
      img.src = resolvePath(cfg.logoPath);
      img.alt = cfg.logoAlt || "ORION.DIGITAL";
      img.width = 38;
      img.height = 38;
      var label = document.createElement("span");
      label.textContent = cfg.brandName || "ORION.DIGITAL";
      el.textContent = "";
      el.appendChild(img);
      el.appendChild(label);
    });
  }

  function initSocialLinks() {
    var containers = document.querySelectorAll("[data-social-links]");
    var social = cfg.social || {};
    var contact = cfg.contact || {};
    var entries = [
      { key: "email", label: (contact.businessEmail || "").trim(), href: contact.businessEmail ? "mailto:" + contact.businessEmail.trim() : "", icon: "mail", isMail: true, ariaLabel: "Email ORION.DIGITAL (" + (contact.businessEmail || "").trim() + ")" },
      { key: "linkedin", label: "LinkedIn", href: social.linkedin || "" },
      { key: "instagram", label: "@oriondigital.co", href: social.instagram || "", icon: "instagram", ariaLabel: "ORION.DIGITAL on Instagram (@oriondigital.co)" },
      { key: "github", label: "GitHub", href: social.github || "" },
    ].filter(function (item) {
      return typeof item.href === "string" && item.href.trim().length > 0;
    });

    containers.forEach(function (container) {
      container.textContent = "";
      if (entries.length === 0) {
        container.hidden = true;
        return;
      }
      container.hidden = false;
      entries.forEach(function (item) {
        var a = document.createElement("a");
        a.href = item.href.trim();
        if (!item.isMail) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
        a.className = "footer-social-link";
        if (item.ariaLabel) a.setAttribute("aria-label", item.ariaLabel);
        if (item.icon === "mail") {
          var mailNS = "http://www.w3.org/2000/svg";
          var mSvg = document.createElementNS(mailNS, "svg");
          mSvg.setAttribute("width", "16");
          mSvg.setAttribute("height", "16");
          mSvg.setAttribute("viewBox", "0 0 24 24");
          mSvg.setAttribute("fill", "none");
          mSvg.setAttribute("stroke", "currentColor");
          mSvg.setAttribute("stroke-width", "1.75");
          mSvg.setAttribute("aria-hidden", "true");
          var mRect = document.createElementNS(mailNS, "rect");
          mRect.setAttribute("x", "2");
          mRect.setAttribute("y", "4");
          mRect.setAttribute("width", "20");
          mRect.setAttribute("height", "16");
          mRect.setAttribute("rx", "2");
          var mPath = document.createElementNS(mailNS, "path");
          mPath.setAttribute("d", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7");
          mSvg.appendChild(mRect);
          mSvg.appendChild(mPath);
          a.appendChild(mSvg);
        } else if (item.icon === "instagram") {
          var svgNS = "http://www.w3.org/2000/svg";
          var svg = document.createElementNS(svgNS, "svg");
          svg.setAttribute("width", "16");
          svg.setAttribute("height", "16");
          svg.setAttribute("viewBox", "0 0 24 24");
          svg.setAttribute("fill", "none");
          svg.setAttribute("stroke", "currentColor");
          svg.setAttribute("stroke-width", "1.75");
          svg.setAttribute("stroke-linecap", "round");
          svg.setAttribute("stroke-linejoin", "round");
          svg.setAttribute("aria-hidden", "true");
          var rect = document.createElementNS(svgNS, "rect");
          rect.setAttribute("x", "2");
          rect.setAttribute("y", "2");
          rect.setAttribute("width", "20");
          rect.setAttribute("height", "20");
          rect.setAttribute("rx", "5");
          rect.setAttribute("ry", "5");
          var path = document.createElementNS(svgNS, "path");
          path.setAttribute("d", "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z");
          var line = document.createElementNS(svgNS, "line");
          line.setAttribute("x1", "17.5");
          line.setAttribute("y1", "6.5");
          line.setAttribute("x2", "17.51");
          line.setAttribute("y2", "6.5");
          svg.appendChild(rect);
          svg.appendChild(path);
          svg.appendChild(line);
          a.appendChild(svg);
        }
        var span = document.createElement("span");
        span.textContent = item.label;
        a.appendChild(span);
        container.appendChild(a);
      });
    });
  }

  function initTestimonials() {
    var section = document.getElementById("testimonials-section");
    if (!section) return;
    var items = Array.isArray(cfg.testimonials) ? cfg.testimonials : [];
    var valid = items.filter(function (t) {
      return t && t.quote && t.author;
    });

    if (valid.length === 0) {
      section.hidden = true;
      section.style.display = "none";
      return;
    }

    var grid = document.getElementById("testimonials-grid");
    if (!grid) return;
    grid.textContent = "";

    valid.forEach(function (t) {
      var card = document.createElement("article");
      card.className = "pillar-card";
      var bq = document.createElement("blockquote");
      bq.style.margin = "0 0 1rem 0";
      bq.textContent = "\u201C" + t.quote + "\u201D";
      var cite = document.createElement("p");
      cite.className = "eyebrow";
      cite.textContent =
        t.author + (t.role ? " · " + t.role : "") + (t.company ? " · " + t.company : "");
      card.appendChild(bq);
      card.appendChild(cite);
      grid.appendChild(card);
    });
  }

  function initMobileMenu() {
    var toggle = document.getElementById("nav-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setDrawer(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      drawer.hidden = !open;
      document.body.style.overflow = open ? "hidden" : "";
      if (open) {
        var first = drawer.querySelector("a, button");
        if (first) first.focus();
      } else {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function () {
      setDrawer(toggle.getAttribute("aria-expanded") !== "true");
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawer(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !drawer.hidden) setDrawer(false);
    });
  }

  function initAccordions() {
    document.querySelectorAll(".faq-trigger, .editorial-service-trigger").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var panelId = btn.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) panel.hidden = expanded;
      });
    });
  }

  var lastModalOpener = null;
  function openPackageModal(serviceSlug, opener) {
    var modal = document.getElementById("package-modal");
    var body = document.getElementById("package-modal-body");
    var titleEl = document.getElementById("package-modal-title");
    if (!modal || !body || !titleEl || !window.ORION_SERVICES) return;

    var service = window.ORION_SERVICES.find(function (s) {
      return s.slug === serviceSlug;
    });
    if (!service) return;

    lastModalOpener = opener || document.activeElement;
    titleEl.textContent = service.title + " — Packages";
    body.textContent = "";

    var grid = document.createElement("div");
    grid.className = "packages-grid";

    ["basic", "standard", "premium"].forEach(function (tierKey) {
      var pkg = service.packages[tierKey];
      var card = document.createElement("div");
      card.className = "package-card" + (tierKey === "standard" ? " package-card--featured" : "");

      var tier = document.createElement("div");
      tier.className = "package-card__tier";
      tier.textContent = pkg.tier + " — " + pkg.name;

      var curFmt = window.ORION_CURRENCY
        ? window.ORION_CURRENCY.formatPrice(pkg.price)
        : (cfg.currencySymbol || "$") + pkg.price;

      var price = document.createElement("div");
      price.className = "package-card__price";
      price.textContent = curFmt;

      var meta = document.createElement("div");
      meta.className = "package-card__meta";
      meta.textContent = pkg.deliveryTime + " · " + pkg.revisions + " · " + pkg.deliverables;

      var list = document.createElement("ul");
      list.className = "package-card__list";
      pkg.features.forEach(function (feat) {
        var li = document.createElement("li");
        li.textContent = "— " + feat;
        list.appendChild(li);
      });

      var cta = document.createElement("a");
      cta.className = "btn " + (tierKey === "standard" ? "btn--primary-light" : "btn--outline-light");
      cta.href =
        resolvePath("contact.html") +
        "?service=" +
        encodeURIComponent(service.title) +
        "&package=" +
        encodeURIComponent(pkg.tier + " (" + curFmt + ")");
      cta.textContent = "Order / Select " + pkg.tier;

      card.appendChild(tier);
      card.appendChild(price);
      card.appendChild(meta);
      card.appendChild(list);
      card.appendChild(cta);
      grid.appendChild(card);
    });

    var curState = window.ORION_CURRENCY ? window.ORION_CURRENCY.getState() : { code: "USD", name: "United States Dollar" };
    var note = document.createElement("p");
    note.className = "config-notice";
    note.style.marginTop = "1.25rem";
    note.textContent = "Prices are displayed in your selected currency (" + curState.code + ") for convenience. Final pricing depends on project scope, requirements and agreed deliverables. " + (service.expenseNote || "Advertising budgets, hosting, domains and third-party tools are billed separately.");

    body.appendChild(grid);
    body.appendChild(note);

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = document.getElementById("package-modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closePackageModal() {
    var modal = document.getElementById("package-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastModalOpener && typeof lastModalOpener.focus === "function") {
      lastModalOpener.focus();
    }
  }

  function initPackageModal() {
    var modal = document.getElementById("package-modal");
    if (!modal) return;
    var closeBtn = document.getElementById("package-modal-close");
    if (closeBtn) closeBtn.addEventListener("click", closePackageModal);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) closePackageModal();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closePackageModal();
    });

    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-open-packages]");
      if (trigger) {
        e.preventDefault();
        openPackageModal(trigger.getAttribute("data-open-packages"), trigger);
      }
    });
  }

  function initContactForm() {
    var form = document.getElementById("enquiry-form");
    if (!form) return;

    var serviceSelect = document.getElementById("enquiry-service");
    function populateServiceOptions() {
      if (!serviceSelect || !window.ORION_SERVICES) return;
      var currentVal = serviceSelect.value;
      while (serviceSelect.options.length > 1) serviceSelect.remove(1);
      window.ORION_SERVICES.forEach(function (s) {
        var opt = document.createElement("option");
        var priceTxt = window.ORION_CURRENCY
          ? window.ORION_CURRENCY.formatPrice(s.startingPrice)
          : (cfg.currencySymbol || "$") + s.startingPrice;
        opt.value = s.title;
        opt.textContent = s.title + " (From " + priceTxt + ")";
        serviceSelect.appendChild(opt);
      });
      if (currentVal) serviceSelect.value = currentVal;
    }
    populateServiceOptions();
    document.addEventListener("orion:currency-ready", populateServiceOptions);

    var params = new URLSearchParams(window.location.search);
    var preService = params.get("service");
    var prePackage = params.get("package");
    if (preService && serviceSelect) {
      Array.from(serviceSelect.options).forEach(function (opt) {
        if (opt.value.toLowerCase() === preService.toLowerCase()) serviceSelect.value = opt.value;
      });
    }
    var packageSelect = document.getElementById("enquiry-package");
    if (prePackage && packageSelect) {
      Array.from(packageSelect.options).forEach(function (opt) {
        if (prePackage.toUpperCase().indexOf(opt.value.toUpperCase()) !== -1) packageSelect.value = opt.value;
      });
    }
    var preCountry = params.get("country");
    var countryInput = document.getElementById("enquiry-country");
    if (preCountry && countryInput && !countryInput.value.trim()) {
      countryInput.value = preCountry.slice(0, 80);
    }

    var contactCfg = cfg.contact || {};
    var hasEmail = typeof contactCfg.businessEmail === "string" && contactCfg.businessEmail.trim().length > 0;
    var hasWa = typeof contactCfg.whatsappNumber === "string" && contactCfg.whatsappNumber.replace(/\D/g, "").length > 0;

    function setError(fieldId, message) {
      var input = document.getElementById(fieldId);
      var err = document.getElementById(fieldId + "-error");
      if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
      if (err) err.textContent = message || "";
    }

    var formStarted = false;
    form.addEventListener("focusin", function () {
      if (!formStarted) {
        formStarted = true;
        trackEvent("form_start", { form_id: "enquiry-form" });
      }
    });

    var leadTrackedForBrief = false;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var hp = document.getElementById("enquiry-honeypot");
      if (hp && hp.value.trim().length > 0) return;

      var name = document.getElementById("enquiry-name").value.trim();
      var email = document.getElementById("enquiry-email").value.trim();
      var business = document.getElementById("enquiry-business").value.trim();
      var websiteEl = document.getElementById("enquiry-website");
      var website = websiteEl ? websiteEl.value.trim() : "";
      var country = document.getElementById("enquiry-country").value.trim();
      var service = document.getElementById("enquiry-service").value.trim();
      var pkg = document.getElementById("enquiry-package").value.trim();
      var budget = document.getElementById("enquiry-budget").value.trim();
      var desc = document.getElementById("enquiry-description").value.trim();

      var hasErrors = false;
      setError("enquiry-name", "");
      setError("enquiry-email", "");
      setError("enquiry-country", "");
      setError("enquiry-service", "");
      setError("enquiry-description", "");

      if (name.length < 2) {
        setError("enquiry-name", "Please enter your full name (at least 2 characters).");
        hasErrors = true;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("enquiry-email", "Please enter a valid email address.");
        hasErrors = true;
      }
      if (country.length < 2) {
        setError("enquiry-country", "Please specify your country or region.");
        hasErrors = true;
      }
      if (!service) {
        setError("enquiry-service", "Please select the service you need.");
        hasErrors = true;
      }
      if (desc.length < 15) {
        setError("enquiry-description", "Please share a brief project description (at least 15 characters).");
        hasErrors = true;
      }

      if (hasErrors) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var curCode = window.ORION_CURRENCY ? window.ORION_CURRENCY.getState().code : "USD";
      var formattedMessage = [
        "ORION.DIGITAL — New Strategy & Service Enquiry",
        "----------------------------------------",
        "Name: " + name,
        "Email: " + email,
        "Business Name: " + (business || "Not provided"),
        "Website URL: " + (website || "Not provided"),
        "City / Country: " + country,
        "Required Service: " + service,
        "Selected Package: " + (pkg || "Undecided"),
        "Estimated Project Budget (" + curCode + "): " + (budget || "To be discussed"),
        "",
        "Project Description:",
        desc,
      ].join("\n");

      leadTrackedForBrief = false;
      trackEvent("form_submit", {
        service: service,
        package: pkg || "Undecided",
        currency: curCode,
        country: country,
      });

      var sendStatus = document.getElementById("enquiry-send-status");
      var submitBtn = form.querySelector('button[type="submit"]');
      var endpoint = typeof contactCfg.formEndpoint === "string" ? contactCfg.formEndpoint.trim() : "";

      function setSendStatus(message, state) {
        if (!sendStatus) return;
        sendStatus.textContent = message || "";
        sendStatus.hidden = !message;
        if (state) sendStatus.setAttribute("data-state", state);
        else sendStatus.removeAttribute("data-state");
      }

      if (endpoint) {
        setSendStatus("Sending your enquiry to our team...", "pending");
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.setAttribute("aria-busy", "true");
        }
        var packet = new URLSearchParams();
        packet.append("name", name);
        packet.append("email", email);
        packet.append("business", business || "Not provided");
        packet.append("website", website || "Not provided");
        packet.append("country", country);
        packet.append("service", service);
        packet.append("package", pkg || "Undecided");
        packet.append("budget", budget || "To be discussed");
        packet.append("currency", curCode);
        packet.append("description", desc);
        packet.append("_subject", "ORION.DIGITAL Enquiry: " + service + " (" + name + ")");
        packet.append("_template", "table");
        packet.append("_captcha", "false");

        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: packet,
        })
          .then(function (res) {
            return res
              .json()
              .catch(function () {
                return {};
              })
              .then(function (data) {
                var accepted = res.ok && String((data && data.success) || "true") !== "false";
                if (!accepted) throw new Error("send-failed");
                return data;
              });
          })
          .then(function () {
            setSendStatus(
              "Enquiry sent. Our team received your brief and will reply to " + email + ". A copy of your brief is below.",
              "sent"
            );
            trackEvent("enquiry_delivered", { service: service, currency: curCode });
          })
          .catch(function () {
            setSendStatus(
              "We could not send it automatically. Use the Email, WhatsApp or Copy button below to reach us directly.",
              "failed"
            );
          })
          .then(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.removeAttribute("aria-busy");
            }
          });
      }

      var outputBox = document.getElementById("enquiry-output");
      var preview = document.getElementById("enquiry-preview");
      var emailBtn = document.getElementById("dispatch-email");
      var waBtn = document.getElementById("dispatch-whatsapp");
      var copyBtn = document.getElementById("copy-enquiry");
      var dispatchNote = document.getElementById("dispatch-status-note");

      if (preview) preview.textContent = formattedMessage;

      if (emailBtn) {
        if (hasEmail) {
          emailBtn.hidden = false;
          emailBtn.href =
            "mailto:" +
            encodeURIComponent(contactCfg.businessEmail.trim()) +
            "?subject=" +
            encodeURIComponent("ORION.DIGITAL Enquiry: " + service + " (" + name + ")") +
            "&body=" +
            encodeURIComponent(formattedMessage);
          emailBtn.removeAttribute("aria-disabled");
          emailBtn.onclick = function () {
            trackEvent("email_click", { service: service });
            if (!leadTrackedForBrief) {
              leadTrackedForBrief = true;
              trackEvent("generate_lead", { method: "email", service: service, currency: curCode });
            }
          };
        } else {
          emailBtn.hidden = true;
        }
      }

      if (waBtn) {
        if (hasWa) {
          var digits = contactCfg.whatsappNumber.replace(/\D/g, "");
          waBtn.hidden = false;
          waBtn.href = "https://wa.me/" + digits + "?text=" + encodeURIComponent(formattedMessage);
          waBtn.target = "_blank";
          waBtn.rel = "noopener noreferrer";
          waBtn.removeAttribute("aria-disabled");
          waBtn.onclick = function () {
            trackEvent("whatsapp_click", { service: service });
            if (!leadTrackedForBrief) {
              leadTrackedForBrief = true;
              trackEvent("generate_lead", { method: "whatsapp", service: service, currency: curCode });
            }
          };
        } else {
          waBtn.hidden = true;
        }
      }

      if (dispatchNote) {
        dispatchNote.textContent =
          hasEmail || hasWa
            ? "Your project brief is ready below. Choose Email or WhatsApp to send directly, or copy it in one click."
            : "Your project brief is formatted below. Copy it in one click to share with our studio team (no automated server transmission is performed from this static page).";
      }

      if (copyBtn) {
        copyBtn.onclick = function () {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(formattedMessage).then(function () {
              copyBtn.textContent = "Copied to Clipboard";
              if (!leadTrackedForBrief) {
                leadTrackedForBrief = true;
                trackEvent("generate_lead", { method: "clipboard", service: service, currency: curCode });
              }
              setTimeout(function () {
                copyBtn.textContent = "Copy Formatted Enquiry";
              }, 2200);
            });
          }
        };
      }

      if (outputBox) {
        outputBox.hidden = false;
        outputBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  function trackEvent(eventName, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  }

  function initAnalyticsEvents() {
    var path = (window.location && window.location.pathname) || "";
    if (/\/services\/[^/]+\.html$/i.test(path)) {
      var h1 = document.querySelector("h1");
      trackEvent("service_view", {
        service_name: h1 ? h1.textContent.trim() : path,
        page_path: path,
      });
    } else if (/\/portfolio\/[^/]+\.html$/i.test(path)) {
      var ph1 = document.querySelector("h1");
      trackEvent("portfolio_view", {
        project_name: ph1 ? ph1.textContent.trim() : path,
        page_path: path,
      });
    }

    document.addEventListener("click", function (e) {
      var cta = e.target.closest('a[href*="contact.html"], a[href="#contact"], [data-track-cta]');
      if (cta) {
        trackEvent("consultation_click", {
          cta_text: (cta.textContent || "").trim().slice(0, 80),
          cta_location: cta.getAttribute("data-track-cta") || path || "/",
        });
      }
      var edTrigger = e.target.closest(".editorial-service-trigger");
      if (edTrigger && edTrigger.getAttribute("aria-expanded") !== "true") {
        var titleEl = edTrigger.querySelector(".editorial-service-title");
        trackEvent("service_view", {
          service_name: titleEl ? titleEl.textContent.trim() : "Service",
          page_path: path || "/",
        });
      }
    });
  }

  function initYear() {
    document.querySelectorAll("[data-current-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initBrandLogo();
    initSocialLinks();
    initTestimonials();
    initMobileMenu();
    initAccordions();
    initPackageModal();
    initContactForm();
    initAnalyticsEvents();
    initYear();
  });
})();
