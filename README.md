# Rugen Myrto · Data science portfolio

[Visit the portfolio](https://rugenmyrto05.github.io/data-science-portfolio/) · [Résumé](https://rugenmyrto05.github.io/data-science-portfolio/resume.html)

I’m a computer science student at Brigham Young University–Idaho. These projects explore questions that interest me about cars and small businesses.

## Projects

- [Did cars get more efficient?](https://rugenmyrto05.github.io/data-science-portfolio/fuel-economy.html) Python and SQL compare 234 fuel economy records across 38 vehicle models. Giving each model equal weight changes the estimated highway MPG gain from 0.03 to 0.81.
- [When does a rental discount pay off?](https://rugenmyrto05.github.io/data-science-portfolio/rental-pricing.html) Adjust daily rates, booked days and variable cost to find the smallest number of days that matches a car’s current contribution. The example uses hypothetical numbers and a 30-day month.

## Reproduce the analysis

Use Python 3.10 or later. The calculations use the standard library, including SQLite.

```sh
python analysis/study.py
python -m unittest discover -s analysis
```

The script runs [the SQL query](analysis/compare.sql), writes [the by-model estimates](analysis/by-model.csv) and prepares the data used by the browser plots. It also checks how the estimates change when identical rows are counted once.

## Edit the site

Install the [Quarto CLI](https://quarto.org/docs/get-started/). Edit the four top-level QMD pages. The navigation lives in `_layout.html` and the website settings in `_quarto.yml`.

```sh
quarto preview
quarto render
```

GitHub Pages serves the rendered `docs` directory from the `main` branch. Re-render and commit that directory with the source whenever you change a page. The site works without a database or third-party scripts.

## Sources

- [EPA fuel economy ratings](https://www.fueleconomy.gov/) via [plotnine 0.15.9, mpg](https://plotnine.org/reference/mpg.html). The dataset includes 1999 and 2008 observations. The sample has no sales weights.
- DM Sans and DM Mono fonts are included under the [DM Sans](assets/DM-Sans-LICENSE.txt) and [DM Mono](assets/DM-Mono-LICENSE.txt) SIL Open Font Licenses.
