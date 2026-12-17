# Earned Value, plainly

**Live:** https://ziyuli23.github.io/evm-dashboard/

Is the program getting a dollar of work for every dollar it spends, and when will it really finish?

Paste a monthly PV / EV / AC export and get:

- **CPI, SPI and Earned Schedule SPI(t)**, the time-based index that doesn't drift back to 1.00 on late programs
- **Four estimates at completion** (budget rate, cumulative CPI, last-3-month CPI, CPI × SPI) and the spread between them
- **TCPI** and the "TCPI − CPI > 0.10" realism check
- **Plain-English flags**: the questions an experienced program controls lead would raise

Everything runs in the browser. Your data never leaves the page.

## Input

A CSV with a header row: `period,pv,ev,ac`. Use **current-period** dollars, one row per month. Leave `ev` and `ac` blank for future months. See [`data/sample-program.csv`](data/sample-program.csv), a synthetic 18-month, $12M program.

## Method

Standard ANSI/EIA-748 and PMI definitions; Earned Schedule per Lipke (2003). All formulas are in [`src/evm.js`](src/evm.js) and on the page.

## Tests

```
node --test tests/
```

The tests cover a textbook example, earned-schedule interpolation, the late-finish case where classic SPI returns to 1.00, CSV parsing, and bad input.

## Limits

EV is only as honest as the claiming method; there's no risk register and no critical path; rebaselines break the trend. See the page for details.

---
By [Zoe Li](https://ziyuli23.github.io/) · MIT License
