# Molhm Alasri — Engineering Portfolio

Personal portfolio site. Electrical Engineering student at NJIT, focused on RF,
embedded systems, electronics, and signal processing.

**Live:** _add your deployed URL here after the first deploy_

## Contents

| File | Page |
| --- | --- |
| `index.html` | Homepage — 3D hero, projects, experience, skills, education, contact |
| `ads-b.html` | Case study: Software-Defined Radio ADS-B Receiver |
| `plant-watering.html` | Case study: Automated Plant-Watering System |
| `uploads/` | Resume PDF and project photography |

## Featured projects

- **Software-Defined Radio ADS-B Receiver** — 1090 MHz receiver on an RTL-SDR with a
  custom Python pipeline from raw IQ samples to decoded aircraft addresses, plus a live
  map. Python, NumPy, FastAPI, Leaflet.
- **Real-Time FIR Filter on FPGA** *(in progress)* — 8-tap low-pass FIR in Verilog on a
  Xilinx Artix-7 with on-chip DDS generation, fixed-point MAC, and a UART stream to a
  Python host. Verilog, Vivado, Basys 3.
- **Internship Application Agent** *(in progress)* — Finds and scores engineering
  internships against my profile, generates tailored application documents, and drives a
  browser to fill employer forms with an observe / decide / act / verify loop. Never
  submits on its own. [Repository](https://github.com/Molhm01/internship-application-agent)
- **Automated Plant-Watering System** — Soil-moisture thresholds driving timed pump
  cycles in an enclosure designed and 3D printed in-house. Arduino, C++, SolidWorks.

## Deploying

Static HTML — no build step, no dependencies. Every page is self-contained.

Point any static host at the repository root:

- **Vercel** — import the repo, framework preset **Other**, root directory `./`
- **Netlify** — drag the folder onto [app.netlify.com/drop](https://app.netlify.com/drop)
- **GitHub Pages** — Settings → Pages → deploy from `main`, folder `/ (root)`

`index.html` must remain at the repository root for the homepage to resolve.

## Contact

- Email — molhmalasri7@gmail.com
- LinkedIn — [molhm-alasri](https://www.linkedin.com/in/molhm-alasri/)
