# Apollo 24|7 Clone + Live Prescription Translator

Built for **NxtWave LevelX Pune** using the **Reverse Engineering Anything (REA)** method: study a real-world app, recreate its main user experience, and add a practical AI feature on top.

For this project, I studied the live **Apollo 24|7** web application and recreated its core pharmacy experience—buying medicines, booking lab tests, and consulting doctors. On top of that, I added a **Live Prescription Translator**. Since doctors' handwriting and medical shorthand (like BD, TDS, AC, or SOS) are often hard to understand, this feature lets users upload a prescription photo and immediately get plain English instructions right inside the app, without having to switch to another platform.

**Live Website:** https://apollo-rx-translator.vercel.app

---

## Screenshots & Sample Testing

### 1. App Interface
![Apollo 24|7 Clone UI] <img width="1469" height="825" alt="Screenshot 2026-12-20 at 8 42 13 PM" src="https://github.com/user-attachments/assets/0203799f-54f0-4896-a6e2-3280efde03f3" />


### 2. Sample Prescription Used for Testing
![Sample Doctor Prescription] <img width="441" height="551" alt="Screenshot 2026-12-20 at 11 29 50 AM" src="https://github.com/user-attachments/assets/e41bba5a-65c1-4460-9608-cf09bc799887" />

*Note: The sample prescription image above is sourced from Google and is used strictly for testing and demonstration purposes.*

---

## What It Does

- **Reverse-Engineered Pharmacy UI:** Includes a location picker, medicine search bar, service tabs (Buy Medicines, Book Lab Tests, Consult Doctors), and a slide-out cart with live totals.
- **Live Prescription Translator:** Upload a prescription photo to decode doctor shorthand (`OD`, `BD`, `TDS`, `AC`, `PC`, `SOS`) into simple English with **Morning, Afternoon, and Night** meal icons.
- **One-Click Add to Cart:** Adds all decoded medicines straight into the cart in a single click.
- **Offline Sample Mode:** Includes a built-in sample prescription button so anyone can test the flow even without uploading a photo.
- **Secure Backend:** Uses a Vercel serverless function (`api/translate.js`) so the Gemini API key stays hidden on the server and is never exposed in the browser or on GitHub.

---

## Tech Stack & Workflow

- **Reverse Engineering Anything (REA):** Used REA MCP to study the live Apollo 24|7 layout and structure, saving the breakdown in `apollo_analysis.md`.
- **Frontend:** HTML5, CSS3, JavaScript.
- **AI Vision:** Google Gemini API (`gemini-3.5-flash-lite`) for reading and translating prescription images.
- **Deployment:** Vercel (frontend hosting + serverless backend).

---

## Project Files

- `index.html` - Main pharmacy UI and prescription translator modal
- `styles.css` - Teal-and-white medical styling
- `app.js` - Search, cart drawer, and frontend translator logic
- `api/translate.js` - Serverless backend function that calls the Gemini API
- `apollo_analysis.md` - Architecture and layout notes from the REA study
- `.env.example` - Safe template showing the required environment variable
- `app-screenshot.png` - Screenshot of the live web app
- `sample-prescription.png` - Sample prescription image (from Google) for testing

---

## How to Run or Deploy

1. Clone this repository and open the folder.
2. Create a `.env` file in the root folder and add your Gemini API key:

    GEMINI_API_KEY=your_key_here

3. To deploy live, import the repo on Vercel, add `GEMINI_API_KEY` under **Project Settings -> Environment Variables**, and deploy.

---

## Disclaimer

This is a demo project built for educational purposes. AI can make mistakes when reading handwriting, so always double-check dosage instructions with a licensed doctor or pharmacist.

---

© 2026 M Sai Varshini. All rights reserved.
