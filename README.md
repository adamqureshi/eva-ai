# EVA-AI-Marketplace (UI demo)

This repo is a **static, UI-only** prototype for an EV-only agentic marketplace on **ONLYEV**.

- **EVA** = the AI agent shoppers talk to (chat/voice)
- Shoppers can **shop EV inventory** or **sell an EV** for **dealer cash offers**
- Dealers can connect an inventory feed and only pay a **success fee** when a deal closes

> This demo is meant for GitHub Pages and conversations with dealers/investors.  
> There’s **no backend** in this prototype (no database, no real dealer feeds, no GPT calls).

---

## Pages

- `index.html` — EVA chat/voice UI (mobile-first)
- `dealer.html` — dealer partner pitch + pricing tiers + signup form (demo)

---

## Repo structure

```
EVA-AI-Marketplace/
  index.html
  dealer.html
  css/
    styles.css
  js/
    app.js
  assets/
    logo.png
```

---

## Run locally

Just open `index.html` in your browser.

---

## Deploy on GitHub Pages

1. Create a GitHub repo named **EVA-AI-Marketplace**
2. Upload the contents of this folder
3. In GitHub:
   - Settings → Pages
   - Source: `Deploy from a branch`
   - Branch: `main` → `/ (root)`
4. Your URL becomes:
   - `https://<your-username>.github.io/EVA-AI-Marketplace/`

---

## Next steps (when you’re ready)

**Inventory ingestion**
- Accept dealer feeds (CSV/XML/JSON, SFTP, DMS export, etc.)
- Normalize fields (VIN, year, make, model, trim, price, mileage, photos)
- Store + index for search (Postgres + pgvector or Elasticsearch)

**EVA (agent)**
- Chat: GPT API via Azure OpenAI
- Voice: Whisper (speech-to-text) + TTS (later)
- Tooling: inventory search tool + lead routing tool + alert creation tool

**Monetization**
- Start with success fee tiers ($500 / $750 / $1,000)
- Later: featured placement, subscription analytics, financing/insurance referrals

---

© ONLYEV — UI demo
