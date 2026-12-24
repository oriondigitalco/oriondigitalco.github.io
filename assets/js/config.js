/**
 * ORION.DIGITAL — Centralized Site Configuration
 * Edit values before deploying. Leave unconfigured social/contact fields as "".
 */
(function (global) {
  "use strict";

  global.ORION_CONFIG = {
    brandName: "ORION.DIGITAL",
    tagline: "Digital Solutions. Real Growth.",
    currency: "USD",
    currencySymbol: "$",
    billingCurrencies: "USD, GBP, EUR, AUD, NZD, AED, SAR, OMR, SGD, INR, CAD",
    websiteUrl: "https://oriondigitalco.github.io/",
    googleAnalyticsId: "G-R1SB0ET3B0",
    logoPath: "assets/images/logo/orion-logo.jpg",
    logoAlt: "ORION.DIGITAL Original OD Monogram Logo",
    contact: {
      businessEmail: "connectwithoriondigital@gmail.com",
      whatsappNumber: "",
      // Static-site form delivery: each valid submission is POSTed here and
      // delivered by email. Leave as "" to disable automatic sending.
      formEndpoint: "https://formsubmit.co/ajax/d2c7a1220e03115a25c802339df98d98",
    },
    social: {
      instagram: "https://www.instagram.com/oriondigital.co/",
      pinterest: "https://www.pinterest.com/oriondigitalco/",
      fiverr: "",
      linkedin: "https://www.linkedin.com/in/orion-digital/",
      github: "",
    },
    fiverrGigs: {
      "social-media-management": "",
      "social-media-optimization": "",
      "graphic-design": "",
      "reels-short-video-editing": "",
      "youtube-thumbnail-design": "",
      "seo-optimization": "",
      "content-writing": "",
      "google-business-profile-optimization": "",
      "google-ads-management": "",
      "meta-ads-management": "",
      "website-design-development": "",
      "logo-brand-identity": "",
      "social-media-marketing-strategy": "",
      "poster-banner-design": "",
      "content-marketing": "",
    },
    testimonials: [],
  };
})(typeof window !== "undefined" ? window : globalThis);
