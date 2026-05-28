# ToS Decoder — AI Terms of Service Analyzer

> An AI-powered web tool that instantly analyzes Terms of Service documents for hidden risks, privacy red flags, and key user protections — built for the **AIIC 2026 Hackathon**.

---

## 🚀 Features

- **Risk Heatmap** — Instantly visualizes critical risks (🔴), warnings (🟡), and protections (🟢)
- **Audit Profiles** — Standard Consumer, GDPR/Privacy Focus, Enterprise Vendor (MSA)
- **Trust Score** — AI-generated score out of 10
- **PDF Export** — Download the full audit summary as a PDF
- **Session Persistence** — Results are saved in `localStorage` across refreshes
- **Powered by Google Gemini** (`gemini-2.5-flash`)

---

## 📁 Project Structure

```
AIIC-2026-Hackathon-AI-Terms-of-Service-Decoder/
├── assets/
│   └── css/
│       └── style.css         # All styles
├── src/
│   └── js/
│       └── app.js            # Application logic (ES module)
├── index.html                # Main entry point
├── config.js                 # 🔒 API key (gitignored — do not commit)
├── config.example.js         # Template for config.js
├── .gitignore
├── LICENSE
└── README.md
```

---

## ⚙️ Setup & Usage

### 1. Clone the repository

```bash
git clone https://github.com/your-username/AIIC-2026-Hackathon-AI-Terms-of-Service-Decoder.git
cd AIIC-2026-Hackathon-AI-Terms-of-Service-Decoder
```

### 2. Configure your API key

Copy the example config and add your key:

```bash
cp config.example.js config.js
```

Then open `config.js` and replace the placeholder with your real key from [Google AI Studio](https://aistudio.google.com/app/apikey):

```js
export const API_KEY = "YOUR_GEMINI_API_KEY_HERE";
```

### 3. Run locally

Because this project uses ES Modules, you **must** serve it via a local HTTP server (not `file://`).

```bash
# Using VS Code Live Server extension (recommended)
# Or using Python:
python -m http.server 8080

# Or using Node.js:
npx serve .
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

---

## 🔐 Security Notes

- **Never commit `config.js`** — it is listed in `.gitignore`
- If you accidentally pushed your API key to GitHub, [revoke it immediately](https://aistudio.google.com/app/apikey) and generate a new one
- This is a **frontend-only** project — the API key is visible in the browser DevTools. For production use, proxy requests through a backend server

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 (Semantic) |
| Styling | Vanilla CSS |
| Logic | Vanilla JavaScript (ES Modules) |
| AI Model | Google Gemini 2.5 Flash via `@google/generative-ai` |

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 👥 Team

Built with ❤️ for the **AIIC 2026 Hackathon**.
