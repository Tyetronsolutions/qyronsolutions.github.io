# Tyetron Solutions — public website (static)

Self-contained static copy of the public business site from QYRON Autonomous 1.0.1. Built for GitHub Pages. On GitHub Pages it never calls the Pi. When the same files are served from the QYRON Pi (same origin as /api/v1/business), the enquiry form stores enquiries on the Pi instead.

## What’s on the page

- Green Tyetron Solutions brand (charcoal `#1A1D1F`, emerald `#00B37E`, lime `#B6F35C`, cream `#F4F1EA`)
- Three packages, prices unchanged. No VAT charged until Tyetron Solutions is VAT-registered: Starter £49/mo and £99 setup; Business £99/mo and £399 setup; Pro £199/mo and £799 setup. Note: “No VAT charged: Tyetron Solutions is not VAT-registered.” (If VAT-registered later: restore “+ VAT” on prices and “All prices exclude VAT at 20%.” in assets/site.js.)
- A "Pilot" section: a barber-shop demonstration (our own demo shop, not a paying customer)
- How it works, a browser-side demo of the four sample receptionists, and a consultation form
- Contact: [hello@tyetron.co.uk](mailto:hello@tyetron.co.uk) · Birmingham, UK · [Tyetron on GitHub](https://github.com/Tyetronsolutions)

## Enquiry form

`ENQUIRY_EMAIL` and `PRIVACY_EMAIL` are set to `qyron.solutionsai@gmail.com`.

On GitHub Pages the form POSTs JSON to `https://qyron-platform.onrender.com/api/enquiries` with `name`, `email`, `phone`, `business` and `message` (the chosen business type is included at the start of `message`). The free server can take about 30 seconds to wake, so the button stays on “Sending…” and the status line asks the visitor to keep the page open. The wait is capped at 60 seconds. A successful response shows a thank-you and clears the form. If the request fails or times out, the status shows an error and the existing pre-filled email draft opens to `qyron.solutionsai@gmail.com`.

Name and business type are required. Email or phone is required: a normal email address, or a phone number of 10 to 15 digits. A hidden website field (`name="website"`) is the spam honeypot; a filled honeypot shows the thank-you and does not send. The consent sentence and the UK GDPR notice are unchanged.

On the Pi, `assets/site.js` checks for the same-origin business API (`/api/v1/business/profile`, never on *.github.io) and, if it is there, posts the enquiry to `/api/v1/business/enquiry`. The Pi only knows four business types, so for "IT help" and "Other" the chosen type is written at the start of the message. If that post cannot reach the Pi, the form tries the platform endpoint, then the email draft.

The "Text us (SMS/iMessage)" and WhatsApp buttons use `CONTACT_PHONE` in `assets/site.js`.

## Hosting

Intended target: GitHub Pages at `https://tyetron.co.uk/` from the public repo `Tyetronsolutions/tyetronsolutions.github.io`.

- Second service line: a “Raspberry Pi & network setup” section (Wi-Fi/network setup, CCTV/cameras, small Pi servers, kiosks/signage, ongoing support). Price on request, enquiry by email or the existing form. No prices, certifications or testimonials are claimed.

## Developer setup

The included `downloads/install-tyetron-widget.py` prints an embed snippet for an approved public agent key. Run `python3 downloads/install-tyetron-widget.py --agent-key YOUR_PUBLIC_AGENT_KEY` and paste the output before `</body>`. The helper uses only Python's standard library.
