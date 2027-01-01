# Stacked

A savings tracker you can install on your phone. Set a goal, log what you save or take out, and follow your monthly plan. It works offline and keeps data only on the device.

## Install

Host these files on any HTTPS static host, then open the link on your phone.

- **iPhone (Safari):** Share, then Add to Home Screen
- **Android (Chrome):** menu, then Install app

When you change any app file, the installed app picks it up the next time it opens online.

## Where the building costs come from

- House: [NAHB, Cost of Constructing a Home 2024](https://www.nahb.org/news-and-economics/housing-economics-plus/special-studies/special-studies-pages/cost-of-constructing-a-home-in-2024), US national averages as shares of the sale price.
- Car: [Argonne National Laboratory, 2000](https://publications.anl.gov/anlpubs/2000/05/36138.pdf), Table 2.3, shares of factory manufacturing cost.

Both are applied as percentages of your goal. You can replace any item with a real price.

## Countries and suggested amounts

Pick where you live to get a currency and, where a published figure exists, a suggested amount. Anything without one is left for you to type. The figures are stored in `data.js` with their sources; they do not update by themselves.

- Homes: [Untera price-per-m² index, June 2026](https://untera.io/market-reports/global-price-per-square-meter-2026) (CC BY 4.0), asking prices.
- Exchange rates: [fawazahmed0/exchange-api](https://github.com/fawazahmed0/exchange-api) (CC0), 1 January 2027.
- Cars, weddings and study: the published reports linked next to each suggestion. Some wedding figures are planning estimates and are labelled as such.
