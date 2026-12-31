# `orient-one-china-travel-open-data`

Open, zero-PII, CC-BY-4.0 structured China travel reference dataset and public Model Context Protocol (MCP) connection kit maintained by [Orient ONE](https://orient-one.com).

## Live Canonical Endpoints

| Resource | URL | Format / Protocol |
| --- | --- | --- |
| **Open China Travel Facts Dataset** | `https://orient-one.com/datasets/china-travel-facts.json` | Schema.org `Dataset` JSON (`CC-BY-4.0`) |
| **Public MCP Server (Remote)** | `https://orient-one.com/mcp` | Stateless MCP Streamable HTTP (`2025-11-25`, auth-free, read-only) |
| **LLM Discovery Index** | `https://orient-one.com/llms.txt` | Markdown summary index |
| **Full Catalog & Itinerary Spec** | `https://orient-one.com/llms-full.txt` | Plain-text / Markdown full corpus |
| **OpenAPI 3.1 Specification** | `https://orient-one.com/openapi/public-knowledge.json` | OpenAPI 3.1.0 JSON |
| **RSS / Discovery Feed** | `https://orient-one.com/feed.xml` | RSS 2.0 XML |
| **Agent Card (A2A)** | `https://orient-one.com/.well-known/agent-card.json` | JSON |
| **API Catalog (RFC 9727)** | `https://orient-one.com/.well-known/api-catalog` | `application/linkset+json` |

> **Canonical MCP Endpoint Note:** The live verified production MCP Streamable HTTP endpoint is **`https://orient-one.com/mcp`** (reverse-DNS registry ID `com.orient-one/travel-knowledge`, v`0.3.0`, domain ownership verified at `https://orient-one.com/.well-known/mcp-registry-auth`).

## What Is Included in This Dataset

1. **China Entry, 240-Hour Visa-Free Transit (TWOV) & 30-Day Visa-Free Reference**:
   - Coverage across 242 ISO countries/regions mapped to official National Immigration Administration (NIA) and Ministry of Foreign Affairs (MFA) guidance.
   - Official NIA 240-hour (10-day) transit conditions, permitted vs. excluded provinces (explicitly noting Tibet, Xinjiang, Gansu, Qinghai, Ningxia, and Inner Mongolia are outside the 24-province transit scope), and mandatory Tibet Travel Permit advisory.
   - Pre-departure reference modules grounded in People's Bank of China (PBOC) foreign card payment guidelines (Alipay / WeChat Pay) and China State Railway Group (12306) high-speed rail rules.
2. **33 China Destinations Matrix**:
   - All 33 canonical Orient ONE China destinations with geographic corridor, curated overview, verified highlights, seasonal calendar windows (where published), canonical HTML URLs, and Markdown mirrors (`*.md`).
3. **Travel Preparation Guides & Frequently Asked Questions**:
   - Core preparation guides (visa-free entry, digital payments, high-speed rail, domestic flight 3C power bank rules), 25 regional field guides with official citation links, and English FAQ reference answers.
4. **Machine Discovery & Agent Endpoints**:
   - Direct references to `llms.txt`, `llms-full.txt`, OpenAPI 3.1, RSS feed, A2A Agent Card, and the 6 read-only MCP tools.

## Connecting to the Public Orient ONE MCP Server (`https://orient-one.com/mcp`)

The Orient ONE MCP server requires **no API key**, **no OAuth**, and **zero personal data** (it rejects `Authorization`, `Cookie`, and PII inputs). It exposes 6 read-only tools:

- `search_china_journeys` — Search published China journeys, verified entry guides, destinations, local experiences, and Q&A guides with alias tolerance (`240h`, `TWOV`, `Yunnan/云南`, `Tibet permit`).
- `check_china_visa_and_entry` — Evaluate 30-day visa-free, 240-hour transit, L-visa, and Tibet Travel Permit guidance across 242 countries/regions with official NIA/MFA citations.
- `list_travel_knowledge` — Paginated listing of published China travel knowledge items.
- `get_travel_knowledge` — Full details, inclusions, limitations, and verified official citations for a single published item.
- `compare_china_routes` — Side-by-side comparison of 2–4 published journeys or experiences.
- `prepare_trip_handoff` — Validate non-personal trip preferences and return an editable first-party `https://orient-one.com/en/plan-my-trip` link.

### Claude Code / Claude Desktop

For **Claude Code** CLI:

```bash
claude mcp add --transport http orient-one-china-travel https://orient-one.com/mcp
```

For **Claude Desktop** (Settings → Connectors → Add custom connector, or MCP config via `mcp-remote`):

```json
{
  "mcpServers": {
    "orient-one-china-travel": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://orient-one.com/mcp"]
    }
  }
}
```

### Cursor (`~/.cursor/mcp.json` or `.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "orient-one-china-travel": {
      "url": "https://orient-one.com/mcp"
    }
  }
}
```

### ChatGPT (MCP Connector & Custom GPT Actions)

- **ChatGPT Remote MCP Connector**:
  - **Name**: `Orient ONE China Travel Knowledge`
  - **Server URL**: `https://orient-one.com/mcp`
  - **Authentication**: `None` (public read-only, zero PII)
- **Custom GPT OpenAPI Action**:
  - Import OpenAPI 3.1 schema directly from `https://orient-one.com/openapi/public-knowledge.json`.

### Quick Verification via `curl`

```bash
curl -sS -X POST https://orient-one.com/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

## Exporting a Fresh Snapshot for GitHub & Hugging Face Hub

Use the included zero-dependency Node 20+ script to fetch live snapshots from `orient-one.com` and produce clean JSON, JSONL, and Markdown files ready for `git push`:

```bash
node export-snapshot.mjs --out ./snapshot
```

Generated files in `./snapshot/`:
- `china-travel-facts.json` — Complete Schema.org `Dataset` JSON
- `data/destinations.jsonl` — 33 China destinations (1 JSON record per line)
- `data/travel-guides.jsonl` — Core preparation & regional field guides (JSONL)
- `data/faq.jsonl` — China travel planning Q&A (JSONL)
- `data/entry-policy-references.jsonl` — NIA / MFA / PBOC / 12306 policy references (JSONL)
- `llms-full.md` — Full Orient ONE catalog & itinerary corpus snapshot
- `MANIFEST.json` — SHA-256 checksums, record counts, source URLs, and license metadata

## License & Citation

This dataset is released under **[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)**. See [`LICENSE`](./LICENSE).

### Plain-Text Citation

> Orient ONE. *Orient ONE Open China Travel Facts & Entry Reference Dataset*. Available at https://orient-one.com/datasets/china-travel-facts.json (licensed under CC BY 4.0). Source website: https://orient-one.com.

### BibTeX Citation

```bibtex
@dataset{orient_one_china_travel_facts,
  author       = {{Orient ONE}},
  title        = {Orient ONE Open China Travel Facts \& Entry Reference Dataset},
  publisher    = {Orient ONE},
  url          = {https://orient-one.com/datasets/china-travel-facts.json},
  note         = {CC-BY-4.0 open dataset; canonical publisher website https://orient-one.com; public MCP endpoint https://orient-one.com/mcp}
}
```

## Disclaimer & Data Boundaries

- **Zero PII**: Contains no traveler personal information, internal pricing/cost records, or private account data.
- **Official Immigration Authority**: Visa, transit, and permit summaries are informational references grounded in published NIA and MFA notices and are not entry approvals or boarding guarantees. Always verify current entry rules directly with China Immigration Inspection (NIA), Chinese diplomatic missions, and operating airlines prior to travel.
