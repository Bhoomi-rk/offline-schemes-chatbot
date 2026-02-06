# Government Schemes Assistant (Offline Chatbot)

A **Progressive Web App (PWA)** that helps users discover government schemes they may be eligible for. The chatbot works **offline** using a Service Worker and IndexedDB, so it can be used in low-connectivity or rural areas.

![Government Schemes Assistant](https://img.shields.io/badge/Offline--First-PWA-667eea?style=flat-square)

## Features

- **Offline-first** – Caches all assets and scheme data; works without internet after first load
- **Chat-style interface** – Describe your situation in natural language (age, occupation, income, location)
- **Eligibility matching** – Matches schemes by age, occupation, gender, location, income, and interests
- **Quick questions** – One-click prompts for students, farmers, women entrepreneurs, and “all schemes”
- **Online/offline indicator** – Status bar shows connection state and number of schemes loaded
- **No backend required** – Pure frontend; scheme data stored in IndexedDB

## Tech Stack

- **HTML5**, **CSS3**, **JavaScript** (vanilla)
- **Service Worker** (`sw.js`) – Caches static assets and `schemes.json` for offline use
- **IndexedDB** – Local database for schemes with indexes on category and keywords
- **No frameworks** – Lightweight and easy to host anywhere

## Project Structure

```
offline-schemes-chatbot/
├── index.html      # Main app shell and chat UI
├── styles.css      # Layout and styling
├── app.js          # Service Worker registration, IndexedDB, online/offline status
├── chatbot.js      # Chat logic, user info extraction, scheme matching, message UI
├── sw.js           # Service Worker (cache install, activate, fetch)
├── data/
│   └── schemes.json  # Government schemes data (eligibility, benefits, documents)
└── README.md
```

## How to Run

1. **Clone or download** this repository.

2. **Serve over HTTP** (required for Service Worker). Examples:
   - **Python 3:**  
     `python -m http.server 8000`
   - **Node (npx):**  
     `npx serve .`  
     or  
     `npx http-server -p 8080`
   - **VS Code:** Use the “Live Server” extension and open the project folder.

3. Open **http://localhost:8000** (or the port you used) in a modern browser (Chrome, Edge, Firefox, Safari).

4. On first load, the app will fetch and cache assets and `data/schemes.json`. After that, it works offline.

## How It Works

1. **Service Worker**  
   On install, it caches `index.html`, `styles.css`, `app.js`, `chatbot.js`, `data/schemes.json`, and `/`. On fetch, it serves from cache first, then network, so the app works offline.

2. **IndexedDB**  
   `app.js` loads `data/schemes.json` and stores each scheme in an IndexedDB store (`SchemesDB`) with indexes on `category` and `keywords` for fast lookup.

3. **User input**  
   The user types a message (e.g. “I’m a 25-year-old student looking for scholarship”). `chatbot.js` extracts:
   - Age, occupation, gender, location, income, interests/keywords

4. **Matching**  
   Schemes are scored by how well they match:
   - Age range, occupation, gender, location, income limit, and keyword/interests.  
   Results are sorted by score; top matches are shown as cards with description, benefits, documents, and match reasons.

5. **Quick questions**  
   Buttons like “Student scholarships” or “Farmer support” pre-fill and send a message to get instant results.

## Scheme Data Format

`data/schemes.json` has:

- **metadata** – version, lastUpdated, totalSchemes
- **schemes** – array of objects with:
  - `id`, `name`, `category`, `description`, `benefits`
  - `eligibility` – e.g. `ageRange`, `occupation`, `gender`, `location`, `incomeLimit`
  - `documents` – list of required documents
  - `keywords` – used for interest-based matching

You can add or edit schemes in `schemes.json`; reload the app to load the updated data into IndexedDB.

## Browser Support

- Modern browsers with **Service Worker** and **IndexedDB** support (Chrome, Edge, Firefox, Safari).
- Must be served over **HTTPS** or **localhost** for the Service Worker to register.

## License

This project is open source. Use and modify as needed for your Buildathon or learning purposes.
