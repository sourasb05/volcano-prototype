# Volcano Brief prototype

Open `dist/index.html` in a browser, or serve `dist` with `python3 -m http.server 8765 --directory dist` from this folder.

A dependency-free prototype using the actual IMO response saved by the notebooks. Select a volcano, search the catalogue, compare the returned current and previous statuses, and filter the deduplicated notice timeline. Official notice links lead to the API's JSON records.

Data is a fixed snapshot from 12 November 2026. No automated refresh, eruption prediction, route advice or invented notice summaries. The included English descriptions come from the response. Source URL and exact retrieval time are in `dist/data.json`.

The app works offline except for links to official sources. `data.js` embeds the same snapshot as `data.json` so the page can also be opened directly from disk.
