# Catalog Lint

[简体中文](README.zh-CN.md) · [Try the sample](https://chaton621.github.io/catalog-lint/) · [Download ZIP](https://github.com/Chaton621/catalog-lint/archive/refs/heads/main.zip) · [Request a rule](https://github.com/Chaton621/catalog-lint/issues/new?template=custom-rule.yml)

Catch errors before publishing a Chinese–English product catalog. Drop a CSV or paste six columns from a spreadsheet. Review duplicates, mismatched units and unusual prices, then export just the rows you want to fix.

**Runs locally.** No account, API key, dependencies or server required. The optional command line tool runs the same checks on multiple files.

![Catalog Lint showing five rows to review in an eight-product sample](docs/preview.png)

## Try it in a minute

1. Open the [demo](https://chaton621.github.io/catalog-lint/) or unzip the download and open `index.html` offline.
2. Click **For review**. The [fictional sample](examples/catalog.csv) flags 5 of 8 rows. Blank the search and switch categories to see how findings overlap.
3. Switch to **Spec issues**. The tea labeled `500 毫升` and `0.5 L` passes. The crackers labeled `200 克` and `250 g` need review.
4. Click **Export CSV** to save the filtered findings. Recheck corrected rows before publishing.

## Input

Use UTF-8 CSV or TSV with at most 2,000 products and 2 MiB per file. Copy the header below to reorder columns, or keep this exact order without a header.

```csv
SKU,Chinese name,English name,Chinese spec,English spec,Unit price
TEA-01,白桃茶,Peach tea,500 毫升,0.5 L,12.50
```

| Check | Default behavior |
| --- | --- |
| Product IDs | Trim spaces, normalize Unicode width, ignore case and flag every duplicate occurrence. |
| Names | Require both names. Translations need a human review. |
| Units | Compare one quantity per field across supported mass, volume, length and count units. Flag unsupported bundles. |
| Price | Require a positive amount with up to two decimal places. With five valid prices, flag values outside one fifth to five times the median. |

Use comparable products in a single currency. The tool does not look up market prices. Save named rule presets for recurring file formats. Only the alias and rule settings are saved in your browser. The web app does not transmit catalog contents or collect analytics. For sensitive data, use the offline download and only process data you are authorized to handle.

## Batch check with Node.js 18+

```sh
node cli.cjs --json examples/catalog.csv
node cli.cjs --out reports --only-issues examples/catalog.csv
node cli.cjs --strict --lang zh --factor 3 examples/catalog.csv
node --test
```

Pass multiple filenames to check separate batches. Duplicates and medians are computed within each file. Output files use the input name plus `.review.csv`. Existing files are never overwritten. JSON summaries identify files and counts. CSV reports contain product data, so keep them private. Import SKU columns as text to preserve leading zeros. Potential formula fields receive a leading apostrophe.

| Exit | Meaning |
| --- | --- |
| 0 | Completed |
| 1 | `--strict` found items for review |
| 2 | Bad arguments, unreadable input or a report could not be written |

## Help and tailored checks

[Report a bug](https://github.com/Chaton621/catalog-lint/issues/new?template=bug.yml) or [request a catalog rule](https://github.com/Chaton621/catalog-lint/issues/new?template=custom-rule.yml). Paid help with column mappings, custom checks and batch export workflows is available by scope. Include a made-up row, the expected result and an approximate batch size. A discussion does not create an order.

**Issues are public.** Never post real files, contacts, credentials or confidential information.

If this saved you a manual check, a star helps other teams find it. [Rights and permissions](RIGHTS.md) · © 2026 Chaton621. Source is public. Copyright and commercial licensing rights are reserved.
