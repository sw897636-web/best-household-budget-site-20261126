[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sw897636-web/best-household-budget-site-20261126/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sw897636-web/best-household-budget-site-20261126/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

# Home Ledger — The Rivera Household Budget

A household budget site for a fictional family — Maya, Jordan and their
son Leo — for November 2026. Overview, budget vs actual, transactions,
bills and subscriptions, savings goals and six-month reports, all on
hash routes, all working in a desktop browser and on a phone.

Every figure on the site is added up from the household's own
transaction list in `app/data.js`: add a transaction and the totals on
every page move with it. Nothing is fetched from the network; the site
is plain HTML, CSS and JavaScript under `app/` with no build step.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and click through the seven sections in
the top nav: Overview, Budget, Transactions, Bills & subscriptions,
Savings goals, Reports and About. On a phone, use the Menu button.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## About the data

The Riveras are fictional and so are these transactions — demo data
made to show how a family budget adds up. The arithmetic is real:
take-home pay $6,850, outflows $5,620.20, $1,229.80 left over, and a
31.1% savings rate once the $900 of automatic savings transfers are
counted in. See the About page in the site for how each number is
calculated.
