# Molhm Alasri | Engineering portfolio

[Live portfolio](https://molhm-alasri-portfolio.vercel.app/) · [Public résumé](https://molhm-alasri-portfolio.vercel.app/Molhm_Alasri_Resume.pdf)

Electrical engineering at NJIT, expected May 2029. Seeking Summer 2027 internships in hardware test, RF and embedded systems.

- [ADS-B receiver](https://molhm-alasri-portfolio.vercel.app/ads-b.html) compares a Python decoder with dump1090 on the same recordings.
- [Plant watering](https://molhm-alasri-portfolio.vercel.app/plant-watering.html) covers sensor troubleshooting, pump timing and enclosure design.
- [MA-8](https://molhm-alasri-portfolio.vercel.app/ma-8.html) runs a 16-instruction 8-bit processor in the browser. [Hardware, assembler, schematics and tests](ma8/README.md) · [Download](MA8.zip).
- [Internship Pilot](https://molhm-alasri-portfolio.vercel.app/internship-agent.html) covers internship search, tailored application materials, submission and tracking.

## Maintenance

The five HTML pages are plain text with shared styles in `site.css` and optional enhancements in `site.js`. No build or secrets are needed. Preview with `python3 -m http.server 8000` and open http://localhost:8000.

Keep the public project URLs and section IDs stable. Update the relevant project page and its summary on `index.html` together. Verify all measurements against actual work. MA-8 uses original DigitalJS browser captures. See ma8/screenshots/SHA256SUMS.txt for checksums and ma8/browser for the simulation inputs.

When replacing the public résumé, use the phone-free version and update both `Molhm_Alasri_Resume.pdf` and the legacy download at `uploads/media-1786347797242-lyk7.pdf`. Keep private application materials out of this repository.

For Vercel, use the repository root as a static site and main as the production branch. Check the production URL after each release.
