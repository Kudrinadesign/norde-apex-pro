# Norde Apex Pro — website prototype

Clickable HTML/CSS/JS prototype of the Norde Apex Pro design test: the homepage and the Contact Us page, desktop 1920 down to mobile 320.

**Live:** https://kudrinadesign.github.io/norde-apex-pro/ — available until 14 December 2026. After that, the workflow in `.github/workflows/pages.yml` replaces the site with a "link expired" page. To extend it, change `EXPIRES` there.

## What works
- **Bundle dropdown** in the buy block: changes the title, price and the mobile "Add to cart for $…" sum; the out-of-stock option has "Notify me". Add to cart increments the cart counter.
- **Elevate everyone** slider (arrows plus swipe), **Tech slider** (accordion, arrows and image stay in sync, 1 / 3).
- **The light of the party**: the four LED patterns switch the photo's light effect.
- **Pro results** on mobile: a swipe carousel with 01 / 03 progress.
- **Contact Us**: topic links scroll to sections; the form validates (error summary with jump links, 13-character serial hint) and shows a success state with a ticket number; the store list filters by city or demo; the map is a stylized illustration with zoom.
- Mobile menu drawer on both pages.

## Notes
- This is a test-assignment prototype, not a production site. Nothing is sent anywhere; the form, cart and subscribe are simulated.
- The **Barlow** font (Google Fonts) stands in for DIN Pro.
- Photos are exported from the Figma file (retouched frames), compressed to WebP, with half-size versions for mobile.
- Copy for Tech slider slides 2–3 ("A new perspective", "High capacity") is placeholder: the brief gives only the first slide's text.
- Contact details, stores and phone numbers are fictional.

## Structure
```
index.html        homepage
contact.html      Contact Us
assets/css        styles (tokens from the Figma design system: 12 col, 50 margin, 25 gutter; 16 margin on mobile)
assets/js         sprite.js (SVG icons from Figma), main.js (interactions)
assets/img        WebP photos
```

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
