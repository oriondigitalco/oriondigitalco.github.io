# ORION.DIGITAL — Google Analytics 4 (`G-R1SB0ET3B0`) & Conversion Tracking Setup

**Measurement ID:** `G-R1SB0ET3B0`  
**Stream URL:** `https://oriondigitalco.github.io/`

---

## 1. Custom Events Implemented in `assets/js/main.js`
All events use a safe `trackEvent(name, params)` helper checking `typeof window.gtag === "function"`, preventing duplicate firing per session/interaction:

| Event Name | Trigger | Parameters Sent |
| :--- | :--- | :--- |
| `service_view` | Opening a `/services/*.html` detail page or expanding an editorial service row | `service_name`, `page_path` |
| `portfolio_view` | Opening a `/portfolio/*.html` case study page | `project_name`, `page_path` |
| `consultation_click` | Clicking any primary consultation CTA (`Book a Free Consultation`, `Get a Free Growth Strategy`) | `cta_text`, `cta_location` |
| `form_start` | First focus/input inside `#enquiry-form` (fired once per page load) | `form_id` |
| `form_submit` | Submitting a valid `#enquiry-form` brief | `service`, `package`, `currency`, `country` |
| `generate_lead` | Confirmed enquiry copy (`copy-enquiry`), Email click (`dispatch-email`), or WhatsApp click (`dispatch-whatsapp`) — fired once per brief so leads are not double-counted | `method`, `service`, `currency` |
| `email_click` | Clicking the formatted `Send via Email` button | `service` |
| `whatsapp_click` | Clicking the formatted `Send via WhatsApp` button | `service` |

---

## 2. How to Mark Key Events (Conversions) in GA4
1. Open **Google Analytics** (`https://analytics.google.com/`) → Select **ORION.DIGITAL** (`G-R1SB0ET3B0`).
2. Go to **Admin** (bottom left) → **Data display** → **Events**.
3. Wait up to 24 hours after first triggers (or use **Admin → DebugView** while testing), then toggle **Mark as key event** on:
   - `generate_lead` (Primary Conversion)
   - `form_submit`
   - `consultation_click`
4. Under **Admin → Data settings → Data retention**, set Event data retention to **14 months** for year-over-year NZ seasonality analysis.
