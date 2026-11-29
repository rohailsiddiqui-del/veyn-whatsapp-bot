# Veyn WhatsApp Bot — Multi-Client AI Bot Platform

Multi-tenant WhatsApp bot platform with RAG-based knowledge retrieval, order management, and complaint handling. Running 24/7 on GCP for multiple enterprise clients.

## What it does

- **Multi-bot architecture** — run multiple client bots from a single deployment
- **RAG knowledge base** — each bot has its own chunked knowledge base for accurate answers
- **QSR order flow** — full cart-building, delivery/pickup selection, branch picker, order confirmation
- **Complaint handling** — 2-step complaint logging with unique reference numbers (CMP-XXXXXX)
- **AI-powered** — Gemini 2.5 Flash with context-aware responses per industry vertical

## Live Clients

| Client | Industry | Features |
|--------|----------|----------|
| Dominos Pakistan | QSR / Fast Food | Order taking, cart, 23 cities + 88 branches, complaint flow |
| Digital Chotu | General | RAG Q&A, outreach |
| Veyn | B2B SaaS | Lead qualification |

## Order Flow

1. Customer mentions item → AI detects intent → builds cart turn-by-turn
2. Cart loop: add items, modify flavors, upsell → "Anything else?"
3. Customer confirms → Delivery or Pickup?
4. Delivery → ask address → extract city → show numbered branch list → customer picks
5. Order summary (items + address + branch) → YES to confirm
6. Order number generated (DOM-XXXXX) + confirmation message

## Tech Stack

| Component | Tech |
|-----------|------|
| WhatsApp | Baileys (multi-device) |
| AI | Gemini 2.5 Flash (Google Vertex AI) |
| Knowledge Base | In-memory RAG with cosine similarity |
| Database | SQLite (per-bot) |
| Runtime | Node.js (ESM) |
| Process Manager | PM2 (GCP Compute Engine) |
| Bot Portal | Express + HTML frontend for QR management |

## Architecture

```
whatsapp-bot/
├── src/
│   ├── answer.mjs        # Core QA + QSR order/complaint logic
│   ├── bot-runner.mjs    # Multi-bot orchestrator
│   ├── gemini.mjs        # LLM integration
│   ├── crm.mjs           # Order/complaint DB operations
│   ├── ingest.mjs        # Knowledge base ingestion
│   └── whatsapp.mjs      # Baileys WA connection
├── bots/
│   └── {bot-id}/
│       ├── config.json   # Per-bot settings (industry, features, phone)
│       └── kb_store/     # Chunked knowledge base (gitignored)
├── portal/               # Web UI for QR scanning + bot management
└── widget/               # Embeddable chat widget
```

## Key Design Decisions

- **`PROCESS_START_MS` guard** — skips messages older than 10s on restart to prevent Baileys replay
- **Industry verticals** — `qsr`, `b2b`, `general` with different prompt templates in `answer.mjs`
- **Cart state machine** — `building_cart` state managed per-phone with `getOrderState`/`setOrderState`
- **Outbound silence** — `mode: outbound` in config silences a bot without stopping it

## Developer tooling: pakistan-mcp

`.mcp.json` registers the [pakistan-mcp](https://zexcart.site/pakistan-mcp/) server (MIT, local, no API key) so Claude Code sessions in this repo get accurate Pakistan tools instead of guessing:

- FBR salaried tax (FY2024-25 to FY2026-27) and year-on-year comparison
- CNIC / phone / IBAN / NTN validation, bank lookup
- PKR formatting (lakh/crore) and amounts in English/Urdu words
- Roman Urdu to Urdu script, Urdu and Hijri dates, Pakistan cities list

Requires Node.js 20+. Equivalent manual setup: `claude mcp add pakistan -- npx -y pakistan-mcp`.
Validators check format/checksum only (no NADRA/FBR/PTA/bank lookups); Hijri dates use Umm al-Qura and can differ by a day from moon-sighting.

### In-bot use of pakistan-toolkit

`src/pk.mjs` wraps `pakistan-toolkit`. Order messages (cart, summary, confirmation) and the admin `orders` command now format amounts with lakh/crore grouping (`Rs 1,250` instead of `Rs.1250`), and `orders` shows a readable phone number (`0300-1234567`) when a contact has no name.

### Roman Urdu voice option

Set `TTS_ROMAN_URDU_SCRIPT=1` to convert Roman Urdu replies to Urdu script (via `urdu-toolkit`) before text-to-speech, so the `ur-PK` voice reads them naturally. Off by default; rare words may transliterate imperfectly, so listen to a few samples before enabling it in production.
