# Volcano Brief

**Understand an official Icelandic volcano update in seconds: what the status is, what changed, when it was published, and where the original notice is.**

A hackathon prototype built on the Icelandic Meteorological Office (IMO) volcano API. Private prototype, running on a saved snapshot from **12 November 2026, 12:46 UTC**.

![Volcano Brief overview](docs/01-overview.png)

---

## The problem

Official volcano information is accurate but written for specialists. It comes as identifiers, alert levels, aviation colour codes, timestamps and long notice histories. Someone who isn't an expert struggles to answer basic questions:

- Which record applies to the volcano I'm looking at?
- What does the reported status mean?
- Did the status go up, go down, or stay the same?
- When was it published?
- Where is the original notice?

A tour guide or accommodation operator who needs to explain an update to visitors faces this directly. So does a student learning how volcanoes are monitored.

> **Problem statement:** help a non-specialist understand the latest official volcano status and what changed from the previous notice, while preserving the original source and publication time.

*This is a proposed user need. We have not yet interviewed users, so we don't know how often it occurs or how well this interface solves it.*

## The solution

Pick a volcano. Volcano Brief shows its current official status, compares it with the previous one, and lays out the notice history as a timeline.

| Need | How the prototype answers it |
|---|---|
| Find the volcano | Searchable catalogue of all 34 volcanoes returned by the API, with zone and coloured status dots. |
| Understand the status | Two separate cards: **Ground activity** (VALS, level 0-3) and **Aviation status** (VONA colour). The official English description is shown with each. |
| See what changed | Each card compares *current* against *previous*: "Ground alert decreased · Level 1 Yellow → Level 0 Green". |
| Know when | Publication dates in UTC on every card and timeline entry. |
| Verify | Every notice links to the official IMO record. |

### Example: Askja, ground alert decreased

The card states the change in plain words and shows the old and new levels with their dates. The timeline underneath is filterable by **All updates / Ground / Aviation**.

![Askja: ground alert decreased from Level 1 Yellow to Level 0 Green](docs/02-ground-alert-decreased.png)

### Why two cards?

Ground alerts describe activity and hazards around the volcano. Aviation colours describe activity relevant to aircraft. They answer different questions and can legitimately differ. Reykjanes, for instance, is Level 2 Orange on the ground but Yellow for aviation. The prototype never merges them into one "danger score".

## What it deliberately does not do

- No eruption prediction.
- No judgement of whether a location or route is safe.
- No live refresh. The data is a fixed snapshot.
- No invented summaries. Descriptions are the English text supplied by IMO.
- No inference from age. An old publication date does not mean a status has expired.

A missing record is shown as "comparison unavailable", never as a normal status.

## Data

- **Source:** [IMO volcano API](https://api.vedur.is/volcanoes/) · [documentation](https://api.vedur.is/volcanoes/)
- **Snapshot:** 34 volcano records (including Beerenberg, Norway), retrieved 12 Nov 2026, 12:46 UTC. The source URL and exact retrieval time are in [dist/data.json](dist/data.json).
- The catalogue is not a list of eruptions or a stream of sensor measurements.
- [dist/data.js](dist/data.js) embeds the same snapshot so the page also works when opened straight from disk. `check.cjs` verifies the two are identical.

## Run it

No build step and no dependencies.

**Directly:** open `dist/index.html` in a browser.

**Local server:**
```bash
python3 -m http.server 8765 --directory dist
```

**Docker:**
```bash
docker compose up -d          # http://127.0.0.1:8091
# or
docker build -t volcano-brief .
docker run -p 8080:8080 volcano-brief
```

The image uses unprivileged nginx with a strict Content-Security-Policy (no network calls are made by the app) and a `/healthz` endpoint. The build runs the checks first and fails if they fail. Set `VOLCANO_BRIEF_PORT` to change the compose port.

## Tests

```bash
node check.cjs
```

Checks all 34 volcanoes render, timeline filters, notice de-duplication, increase/decrease comparisons (Askja, Bárðarbunga), missing-record handling, search, and snapshot consistency.

## Project layout

```
dist/
  index.html   page shell
  app.js       selection, comparison logic, timeline
  style.css    styling
  data.json    IMO snapshot
  data.js      same snapshot, embedded for file:// use
docs/          README screenshots
check.cjs      offline checks
Dockerfile, nginx.conf, docker-compose.yml
```

Further reading: [VOLCANO_PROTOTYPE_GUIDE.md](../VOLCANO_PROTOTYPE_GUIDE.md), a beginner's guide covering the terms and data.

## Next steps

- Test with real users, such as tour guides, to check they read the status and change correctly.
- Add automatic refresh from the live API, with a visible "last checked" time.
- Link each status to IMO's plain-language explanation of the alert levels.
