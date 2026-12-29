<p align="center"><a href="https://jj-ccc.github.io/CREDO/"><img src="assets/figures/cover.png" alt="CREDO — Agentic Multivariate Time Series Cleaning via Credibility-Weighted Manifold Projection" width="100%"></a></p>

<p align="center"><strong>Yujia Chen · Rui Sun · Huayu Mai · Tianzhu Zhang · Yongdong Zhang · Feng Wu</strong></p>
<p align="center"><a href="https://jj-ccc.github.io/CREDO/"><strong>Project page</strong></a> · <a href="https://github.com/jj-ccc/CREDO_code">Research code</a> · <a href="https://jj-ccc.github.io/CREDO/#examples">Signal gallery</a> · <a href="https://jj-ccc.github.io/CREDO/#results">Interactive results</a> · <a href="https://jj-ccc.github.io/CREDO/#transfer">Transfer experiments</a></p>

## How far should a reading move?

A failing sensor and a genuine switch can look similar. CREDO learns from the contaminated series, estimates which readings to trust and controls each move toward its projection. On the [project page](https://jj-ccc.github.io/CREDO/), adjust the pull-back slider to see this idea in a conceptual three-dimensional view.

<p align="center"><a href="https://jj-ccc.github.io/CREDO/#examples"><img src="assets/figures/psm.png" alt="A PSM offset in window space and in time" width="100%"></a></p>

In this PSM example, 29 of 38 windows initially fall outside the contour containing 90% of clean windows. After repair all 38 fall inside. The [four signal panels](https://jj-ccc.github.io/CREDO/#examples) compare a bias, a drift, a genuine switch and electrode motion. Toggle individual signals to inspect where estimates overlap.

## Benchmark

| Track | Test inputs | Settings won | Mean RMSE reduction |
|---|---:|---:|---:|
| A · Whole rows | 130 | 5 / 5 | 55.47% |
| B · Cell faults and time shifts | 120 | 24 / 24 | 33.85% |
| C · ECG noise | 12 | 1 / 1 | 75.45% |
| **All tracks** | **262** | **30 / 30** | **38.84%** |

<p align="center"><a href="https://jj-ccc.github.io/CREDO/#results"><img src="assets/figures/benchmark.svg" alt="RMSE reduction in all 30 settings" width="100%"></a></p>

Each setting compares the mean RMSE of CREDO with the lowest mean among 18 competing methods. The headline reduction averages the 30 percentages with equal weight. Open any row of the [comparison table](https://jj-ccc.github.io/CREDO/#results) for the complete ranking, including R0.

## New data and downstream forecasts

The [transfer section](https://jj-ccc.github.io/CREDO/#transfer) covers two separate tests. On Weather, the frozen cleaner reduces RMSE by 13.9% for mixed faults and 19.1% for whole rows under channel-wise MAD scaling. In forecasting, cleaning the training prefix reduces test MSE relative to R0 for both DLinear and PatchTST on ETTh1 and PSM.

| Download | Contents |
|---|---|
| [Main table](assets/data/credo-benchmark.csv) | All 30 settings, method means and the strongest competitor in each setting |
| [Corruption levels](assets/data/corruption-levels.csv) | Ten SWaT row rates, four PSM mixtures and six ECG noise levels |
| [Weather](assets/data/weather.csv) | Original-unit and channel-scaled RMSE for two settings |
| [Forecasting](assets/data/forecasting.csv) | Test MSE and MAE for each dataset, forecaster and cleaning method |
| [Individual inputs](https://github.com/jj-ccc/CREDO_code/blob/main/results/per_input.csv) | 262 test inputs with R0, CREDO and all competitors |

## Method and code

<p align="center"><a href="https://jj-ccc.github.io/CREDO/#method"><img src="assets/figures/framework.png" width="92%" alt="Learning credibility and applying a typed repair"></a></p>

[Read the method guide](https://github.com/jj-ccc/CREDO_code/blob/main/docs/pipeline.md) · [Run the CPU example](https://github.com/jj-ccc/CREDO_code#quick-start) · [Reproduce an input](https://github.com/jj-ccc/CREDO_code#one-input-at-a-time)

## Preview locally

Run `python -m http.server 8000` in this directory and open `http://localhost:8000`. The page also runs directly from `index.html`. Figures, data and fonts are served locally.

| Files | Role |
|---|---|
| `assets/js/art.js` | Interactive manifold and pull-back control |
| `assets/js/data.js` | Example windows and benchmark settings |
| `assets/js/evidence.js` | Level curves, Weather and forecast summaries |
| `assets/js/main.js` | Signal toggles, keyboard controls, filters and detail views |
| `assets/style.css` and `assets/exhibits.css` | Layout, charts, typography and light and dark themes |
| `assets/fonts/` | Newsreader, DM Sans and IBM Plex Mono with their licenses |
