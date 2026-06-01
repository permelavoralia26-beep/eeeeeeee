# FotoMercato — Platform Architecture

## Database Schema

### users
| col | type | notes |
|-----|------|-------|
| id | uuid PK | |
| email | varchar unique | |
| password_hash | varchar | bcrypt |
| display_name | varchar | |
| avatar_url | varchar | |
| role | enum('buyer','seller','both') | |
| grandma_mode | boolean default false | UI preference |
| preferred_lang | varchar(5) | BCP-47 e.g. "it","en-US" |
| preferred_currency | char(3) | ISO 4217 |
| stripe_account_id | varchar | Stripe Connect |
| wallet_balance_cents | integer default 0 | platform wallet |
| created_at | timestamptz | |

### photos
| col | type | notes |
|-----|------|-------|
| id | uuid PK | |
| seller_id | uuid FK→users | |
| title | varchar | |
| description | text | |
| category | varchar | |
| tags | text[] | |
| price_cents | integer | in EUR |
| currency | char(3) | always EUR stored, display converted |
| license_type | enum('personal','commercial','extended') | |
| file_original_url | varchar | private S3/R2 key |
| file_watermarked_url | varchar | public CDN url |
| file_thumbnail_url | varchar | |
| width_px | integer | |
| height_px | integer | |
| ai_metadata | jsonb | Vision API response |
| print_available | boolean default false | |
| print_sizes | jsonb | [{size,price_cents}] |
| status | enum('draft','active','sold','deleted') | |
| view_count | integer default 0 | |
| created_at | timestamptz | |

### transactions
| col | type | notes |
|-----|------|-------|
| id | uuid PK | |
| photo_id | uuid FK→photos | |
| buyer_id | uuid FK→users | |
| seller_id | uuid FK→users | |
| type | enum('digital','print') | |
| gross_cents | integer | buyer paid |
| platform_fee_cents | integer | 15% |
| seller_net_cents | integer | 85% |
| stripe_payment_intent_id | varchar | |
| stripe_transfer_id | varchar | |
| print_order_id | varchar | Gelato/Prodigi order |
| print_status | varchar | |
| download_token | varchar unique | one-time or time-limited |
| download_expires_at | timestamptz | |
| status | enum('pending','completed','refunded','disputed') | |
| created_at | timestamptz | |

### wallet_movements
| col | type | notes |
|-----|------|-------|
| id | uuid PK | |
| user_id | uuid FK→users | |
| amount_cents | integer | positive=credit, negative=debit |
| type | enum('sale','purchase','withdrawal','refund') | |
| reference_id | uuid | FK→transactions or payout |
| balance_after_cents | integer | snapshot |
| created_at | timestamptz | |

### i18n_translations (cache)
| col | type | notes |
|-----|------|-------|
| source_hash | varchar PK | sha256(text+source_lang) |
| source_text | text | |
| source_lang | varchar | |
| target_lang | varchar | |
| translated_text | text | |
| created_at | timestamptz | |

---

## Tech Stack — "Full-Code Snello" (online in 48h)

### Frontend
- **Next.js 14** (App Router) — SSR/SSG, SEO-ready
- **Tailwind CSS v3** — utility-first, tema grandma con CSS variables
- **shadcn/ui** — componenti accessibili (radix-ui sotto)
- **Framer Motion** — animazioni micro-interazioni
- **Zustand** — stato globale leggero

### Backend / API
- **Next.js API Routes** — per semplicità monorepo
- **Prisma ORM** + **PostgreSQL** (Supabase free tier)
- **Supabase Auth** — auth già pronta (email, Google, Apple)
- **Supabase Storage** — S3-compatible per file foto

### AI / ML
- **OpenAI Vision API** (gpt-4o) — analisi immagini → tag automatici
- **OpenAI Whisper API** — trascrizione audio vocale
- **OpenAI GPT-4o** — genera title/desc/tags da trascrizione
- **DeepL API** — traduzioni di qualità (o OpenAI come fallback)

### Pagamenti
- **Stripe Connect (Express)** — split payment automatico
- **Stripe Webhooks** — aggiornamento wallet in real-time

### Print on Demand
- **Gelato API** — stampe, spedizione globale, margini buoni

### Infrastruttura
- **Vercel** — deploy frontend (gratis fino a scala)
- **Supabase** — DB + Auth + Storage (gratis fino a 500MB)
- **Cloudflare R2** — CDN per watermark/thumbnail (gratis 10GB)
- **Resend** — email transazionali (gratis 3k/mese)

### Stima costi 0-100 utenti: ~€0/mese
### Stima costi 100-10k utenti: ~€50-200/mese

---

## User Flow — Venditore

1. Registrazione (email o Google, 30 secondi)
2. Scelta modalità: Standard vs **Modalità Nonna**
3. Upload foto (drag&drop o pulsante grande)
4. AI analizza immagine → pre-compila tutto
5. Opzionale: registra voce → AI perfeziona descrizione
6. Venditore vede prezzo suggerito, conferma o modifica
7. Sceglie se offrire solo digitale o anche stampa
8. Pubblica → foto live con watermark automatico

## User Flow — Acquirente

1. Naviga / cerca (lingua e valuta automatiche)
2. Vede anteprima watermarked
3. Opzionale: AR "vedi sul mio muro"
4. Sceglie: file digitale o stampa (taglia/materiale)
5. Paga con Stripe (carta, Apple Pay, Google Pay)
6. Digitale: riceve link download con token one-time
7. Stampa: ordine automatico a Gelato, tracking spedizione
