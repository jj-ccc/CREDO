<p align="center"><img src="assets/figures/cover.png" alt="CREDO — Agentic Multivariate Time Series Cleaning via Credibility-Weighted Manifold Projection" width="100%"></p>

<p align="center"><a href="https://jj-ccc.github.io/CREDO/"><strong>Project page</strong></a> · <a href="https://github.com/jj-ccc/CREDO_code">Research code</a> · <a href="assets/data/credo-benchmark.csv">Benchmark results</a></p>

## CREDO

How much should a sensor reading change? CREDO estimates the credibility of each observation, learns a manifold from the contaminated series and uses independent evidence to control the size of each repair.

The [examples](https://jj-ccc.github.io/CREDO/#examples) compare sustained bias, slow drift, a genuine switch and ECG noise. The [benchmark explorer](https://jj-ccc.github.io/CREDO/#results) reports all 30 settings and 18 competitors. Each percentage compares mean RMSE within one setting. The reported 38.8% is the arithmetic mean of those 30 reductions.

## Preview

Open `index.html` directly, or serve this directory with `python -m http.server 8000`. All figures, data and fonts are local. The site has no build step. GitHub Pages can serve `main` from the repository root.

## Files

- `assets/js/art.js` draws the illustrative manifold. The slider interpolates between an observation and its projection.
- `assets/js/data.js` holds the plotted paths for the four example windows and the setting-level results.
- `assets/data/credo-benchmark.csv` provides the full comparison in a portable table.
- `assets/figures/` contains the architecture, PSM case study and project cover.
- `assets/fonts/` includes Newsreader, DM Sans and IBM Plex Mono with their licenses.
