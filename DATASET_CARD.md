---
license: cc-by-4.0
language:
  - en
task_categories:
  - question-answering
  - text-retrieval
  - text-generation
pretty_name: Orient ONE Open China Travel Facts & Entry Reference Dataset
size_categories:
  - n<1K
tags:
  - china-travel
  - tourism
  - visa-policy
  - geography
  - mcp
source_datasets:
  - original
configs:
  - config_name: destinations
    data_files:
      - split: train
        path: data/destinations.jsonl
  - config_name: travel_guides
    data_files:
      - split: train
        path: data/travel-guides.jsonl
  - config_name: faq
    data_files:
      - split: train
        path: data/faq.jsonl
  - config_name: entry_policy_references
    data_files:
      - split: train
        path: data/entry-policy-references.jsonl
---

# Dataset Card for Orient ONE Open China Travel Facts & Entry Reference Dataset

## Dataset Summary

The **Orient ONE Open China Travel Facts & Entry Reference Dataset** is an open, zero-PII, machine-readable reference corpus for inbound travel to mainland China, published directly by [Orient ONE](https://orient-one.com) under **CC-BY-4.0**.

Live canonical JSON source: `https://orient-one.com/datasets/china-travel-facts.json`
Full plain-text / Markdown corpus: `https://orient-one.com/llms-full.txt`
Live read-only MCP endpoint: `https://orient-one.com/mcp` (`com.orient-one/travel-knowledge` v`0.3.0`)

The dataset is designed for search indexing, retrieval-augmented generation (RAG), travel-planning agents, geography and visa-policy QA evaluation, and open LLM training/fine-tuning (explicitly opted in via `Content-Signal: ai-train=yes, search=yes, ai-input=yes`).

## Supported Tasks and Use Cases

- **Question Answering (`question-answering`)**: Answering factual China inbound travel questions on 240-hour visa-free transit (TWOV), 30-day visa-free entry, Tibet Travel Permits, Alipay/WeChat Pay international card binding, high-speed rail (12306) baggage/boarding, and domestic flight 3C power bank rules.
- **Information Retrieval (`text-retrieval`)**: Grounding LLM assistants and MCP clients with canonical Orient ONE destination, regional field guide, and Markdown mirror URLs (`*.md`).
- **Travel Planning Synthesis (`text-generation`)**: Multi-region China itinerary research across 33 verified geographic corridors with seasonal window notes and curated highlights.

## Dataset Structure

Snapshots exported with `export-snapshot.mjs` provide both the unified Schema.org `Dataset` JSON (`china-travel-facts.json`), a full Markdown catalog snapshot (`llms-full.md`), and four tabular JSONL splits under `data/`:

### 1. `data/destinations.jsonl` (33 records)

| Field | Type | Description |
| --- | --- | --- |
| `slug` | `string` | Canonical URL slug (e.g. `beijing`, `yunnan`, `hexi-corridor-dunhuang`) |
| `name` | `string` | Verified English destination name |
| `corridor` | `string` | Geographic region and corridor classification in China |
| `eyebrow` | `string` | Short thematic regional header |
| `summary` | `string` | Concise signature summary |
| `overview` | `string` | Editorial overview of landmarks and regional character |
| `canonicalUrl` | `string` | Canonical HTTPS HTML page (`https://orient-one.com/en/destinations/{slug}`) |
| `markdownUrl` | `string` | Direct Markdown mirror (`https://orient-one.com/en/destinations/{slug}.md`) |
| `knowledgeApiUrl` | `string` | Public JSON knowledge endpoint (`https://orient-one.com/knowledge/destinations/{slug}`) |
| `bestSeasonNote` | `string \| null` | Verified seasonal note when explicitly published in source calendars/records |
| `recommendedMonths` | `string[]` | Recommended calendar months (e.g. `["Apr", "May", "Sep", "Oct"]`) from verified 12-month climate calendars |
| `goodMonths` | `string[]` | Secondary shoulder-season months from verified climate calendars |
| `idealDurationNote` | `string \| null` | Recommended stay duration when published |
| `highlights` | `string[]` | Verified regional highlights and landmark titles |
| `relatedGuideUrls` | `string[]` | Canonical URLs of linked Orient ONE regional field guides |

### 2. `data/travel-guides.jsonl` (29 records: 4 core + 25 regional field guides)

| Field | Type | Description |
| --- | --- | --- |
| `guideTier` | `"core" \| "regional"` | Whether the guide is a core national preparation guide or regional corridor field guide |
| `slug` | `string` | Canonical travel guide slug |
| `title` | `string` | Full guide title |
| `topicOrSubtitle` | `string` | Guide topic or subtitle |
| `summary` | `string` | Verified concise guide abstract |
| `updatedAt` | `string \| null` | ISO-8601 `YYYY-MM-DD` update date |
| `relatedDestinationSlugs` | `string[]` | Linked destination slugs from the 33-destination matrix |
| `canonicalUrl` | `string` | Canonical HTTPS guide URL (`https://orient-one.com/en/travel-guide/{slug}`) |
| `markdownUrl` | `string` | Direct Markdown mirror (`https://orient-one.com/en/travel-guide/{slug}.md`) |
| `knowledgeApiUrl` | `string` | Public JSON endpoint (`https://orient-one.com/knowledge/travel-guides/{slug}`) |
| `officialCitationUrls` | `string[]` | Official HTTPS authority citation URLs (NIA, MFA, PBOC, 12306, CAAC, etc.) |

### 3. `data/faq.jsonl` (15 records)

| Field | Type | Description |
| --- | --- | --- |
| `topicId` | `string` | FAQ topic identifier (`before-you-inquire`, `planning`, `pricing-and-payments`, `preparing`, `during-your-trip`, `changes-and-cancellation`) |
| `topicTitle` | `string` | Human-readable FAQ topic heading |
| `question` | `string` | Canonical traveler question |
| `answer` | `string` | Verified English answer |
| `canonicalUrl` | `string` | Canonical FAQ URL (`https://orient-one.com/en/faq`) |
| `markdownUrl` | `string` | Markdown mirror (`https://orient-one.com/en/faq.md`) |
| `relatedCanonicalUrl` | `string \| null` | Optional linked guide or policy URL |

### 4. `data/entry-policy-references.jsonl` (7 official authority references)

| Field | Type | Description |
| --- | --- | --- |
| `code` | `string` | Policy ledger code (e.g. `POL-NIA-TWOV-240H`, `POL-MFA-UNILATERAL-30D`) |
| `title` | `string` | Official policy or guideline title |
| `authorityName` | `string` | Issuing Chinese government or regulatory authority |
| `sourceUrl` | `string` | Official HTTPS authority URL |
| `effectiveFrom` | `string` | ISO-8601 `YYYY-MM-DD` effective date |
| `applicableConditions` | `string` | Verified summary of scope and eligibility conditions |
| `keyExceptions` | `string` | Verified exclusions and boundary conditions |

## Data Provenance & Authoritative Sources

All facts in this dataset are compiled strictly from verified Orient ONE first-party content modules and cited official primary authorities:

- **National Immigration Administration of China (NIA)** — 240-Hour Visa-Free Transit Policy & 65-Port Schedule (`https://en.nia.gov.cn/n147418/n147463/c183412/content.html`) and ASEAN Xishuangbanna 6-Day Group Policy (`https://en.nia.gov.cn/n147418/n147468/c180362/content.html`).
- **Ministry of Foreign Affairs of the PRC (MFA)** — Unilateral 30-Day Visa-Free Policy (`https://cs.mfa.gov.cn/fwxx/wgrlh/`), Bilateral Mutual Visa Exemption Treaties (`https://cs.mfa.gov.cn/zlbg/bgzl/lhqz/`), and Consular Service Network (`https://consular.mfa.gov.cn/VISA/`).
- **People's Bank of China (PBOC)** — Guide to Payment Services in China for Foreign Visitors (`https://www.pbc.gov.cn/en/3688110/3688172/5188125/5270763/index.html`).
- **China State Railway Group (Railway 12306)** — Real-Name Passport Ticketing & Baggage Regulations (`https://www.12306.cn/en/`).

## Privacy, Safety & Limitations

- **Zero Personal Data (Zero PII)**: The dataset contains no traveler names, emails, phone numbers, passport numbers, account tokens, or private operational/cost records.
- **Time-Sensitive Immigration Rules**: Visa-free country lists, treaty extensions, port schedules, and Tibet/border permit policies can change by official decree. Nothing in this dataset constitutes legal advice, a visa approval, or a boarding guarantee; travelers and AI agents must confirm live entry conditions directly with NIA, MFA, or operating airlines.
- **No Instant Inventory**: Orient ONE operates on a human-verified Request-to-Book model and publishes no synthetic live hotel or train seat availability.

## Licensing & Citation

Licensed under **Creative Commons Attribution 4.0 International (`cc-by-4.0`)**: `https://creativecommons.org/licenses/by/4.0/`.

```bibtex
@dataset{orient_one_china_travel_facts,
  author       = {{Orient ONE}},
  title        = {Orient ONE Open China Travel Facts \& Entry Reference Dataset},
  publisher    = {Orient ONE},
  url          = {https://orient-one.com/datasets/china-travel-facts.json},
  note         = {Licensed under CC BY 4.0; https://orient-one.com}
}
```
