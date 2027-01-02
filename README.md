# Molhm Alasri | Engineering portfolio

[Live portfolio](https://molhm-alasri-portfolio.vercel.app/) · [Public résumé](https://molhm-alasri-portfolio.vercel.app/Molhm_Alasri_Resume.pdf)

Electrical engineering at NJIT, expected May 2029. Seeking Summer 2027 internships in hardware test, RF and embedded systems.

- [ADS-B receiver](https://molhm-alasri-portfolio.vercel.app/ads-b.html) compares a Python decoder with dump1090 on the same recordings.
- [Plant watering](https://molhm-alasri-portfolio.vercel.app/plant-watering.html) covers sensor troubleshooting, pump timing and enclosure design.
- [MA-8](https://molhm-alasri-portfolio.vercel.app/ma-8.html) documents the half-adder milestone of an in-progress 8-bit CPU. The JavaScript reference is separate from the original CircuitVerse images. Toggle A and B to check sum and carry against the four truth-table rows.
- [Internship Pilot](https://molhm-alasri-portfolio.vercel.app/internship-agent.html) covers internship search, tailored application materials, submission and tracking.

## Maintenance

The five HTML pages are plain text with shared styles in `site.css` and optional enhancements in `site.js`. No build or secrets are needed. Preview with `python3 -m http.server 8000` and open http://localhost:8000.

Keep the public project URLs and section IDs stable. Update the relevant project page and its summary on `index.html` together. Verify all measurements against actual work. The radar is illustrative.

When replacing the public résumé, use the phone-free version and update both `Molhm_Alasri_Resume.pdf` and the legacy download at `uploads/media-1786347797242-lyk7.pdf`. Keep private application materials out of this repository.

For Vercel, use the repository root as a static site and main as the production branch. Check the production URL after each release.
