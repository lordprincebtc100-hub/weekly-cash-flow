# Weekly Cash Flow

[Open calculator](https://weekly-cash-flow.humaneadage4096.chatgpt.site)

**Scenario** · All receipts arrive one week late. Final receipts fall outside the forecast. The comparison keeps all other inputs fixed. Save plan downloads the current inputs and labels as unencrypted JSON. Open saved plan validates the file and recalculates results. Pinned comparisons are temporary.

Forecast weekly cash balances, spot the first week below your reserve and see how much extra cash would cover the gap.

Pin your forecast, then move a customer payment to a later week. Compare the two plans to see whether you can still cover upcoming bills.

## Recovery after a shortfall

With 500 cash and a 400 reserve, a 200 outflow creates a 100 gap. A later 300 inflow restores cash but cannot erase the earlier shortfall.

[Calculation](site/engine.js) · [Regression test](tests/engine.test.js) · [Related work: Invoice Aging Report](https://github.com/lordprincebtc100-hub/invoice-aging-report) · [Portfolio](https://github.com/lordprincebtc100-hub/data-analysis-portfolio)

## How to use it

Intended users are small business owners planning payments. Enter your opening cash and the minimum you want to keep. Add weeks in order, including quiet weeks. Count money only when you expect it to change hands.

**Features** — Track running balances, first shortfall and the largest opening/week-end reserve gap. Each week also shows a conservative possible low balance and reserve gap if all payments occur before all receipts. Users can add, remove and edit rows, calculate, clear, load a worked example and print the result.

**Outside v1** — Bank feeds, lending decisions and tax forecasts. No account, cloud sync or third-party integration.

## Worked example

Open the app and select **Try example**. These are fictional inputs for checking the calculation. Cash drops from 1,200 to 650 and then 150. An extra 350 would keep the balance at 500 before the final recovery to 1,250.

The example passes when the headline reads **350.00**, all rows appear in the breakdown and editing any input hides the previous result. No adoption or impact figures have been assumed.

### Compare two options

Select **Pin for comparison** after calculating. Edit an amount or time, then calculate again. The pinned copy includes the original inputs and results. Print both together or remove the pinned copy. Clear and Try example replace both plans after confirmation. Reloading may discard the session. Check your print preview for clipped fields before sharing.

## Architecture and actual data model

```mermaid
flowchart LR
    User --> Form
    Form --> Validation
    Validation --> Engine
    Engine --> Report
    Report --> Print[Browser print dialog]
    Validation --> Errors[Correct invalid fields]
```

The HTTPS host serves static files only. The DOM holds one editable plan plus an optional read-only comparison with the fields below and 1–50 rows. Each row has an optional 45-character label and the numeric fields listed below. Position determines display order. These are the implemented local form fields. There are no database tables, persistent collections or external schemas.

| Plan field | Input |
|---|---|
| Opening cash | 0.0 to 100000000.0, up to 2 decimal places |
| Minimum reserve | 0.0 to 100000000.0, up to 2 decimal places |

| Row field | Input |
|---|---|
| Cash in | 0.0 to 100000000.0, up to 2 decimal places |
| Cash out | 0.0 to 100000000.0, up to 2 decimal places |

`site/engine.js` parses decimal text to scaled integers, validates ranges and calculates the report. `site/app.js` reads the form and renders text safely. A recalculation visits each row a bounded number of times. Runtime and report space grow linearly with the row count.

**Trust boundary** — No login or backend. Anyone with access to the tab can read the plan. No app storage, analytics or submission endpoints. The host may log page requests. Browser history restoration and print files are outside the app’s control. Use a private device, avoid identifiers and protect printouts.

## Failure handling

The headline checks opening and week-end balances only. The separate possible timing gap is a conservative lower-bound calculation: starting cash for the week minus all expected payments, before any receipts. It shows the first possible timing shortfall and the maximum extra cash needed under that assumption. It is not a daily forecast or a recommendation to borrow. Verify individual payment and receipt dates. For example, opening cash 500, reserve 400, receipt 300 and payment 300 closes at 500 (headline gap 0) but may temporarily drop to 200, requiring an additional 200 to maintain the reserve if the payment is first. Missing fields, negatives, unsupported precision and out-of-range inputs block calculation. Use a decimal point without grouping separators. Row labels may repeat and each entry counts separately. Removing the last row leaves a blank row. Replacing an edited plan asks for confirmation.

No runtime API calls means no API quota or retry loop. If a static asset fails, restore connectivity and reload before entering data. For host HTTP 429 responses, respect Retry-After and avoid repeated refreshes. A failed print can be retried while the plan is open. Unsaved work can be lost on navigation.

## Phased build and verification

| Phase | Acceptance check |
|---|---|
| Setup | Serve site locally. The form opens on a phone and desktop without credentials. |
| Vertical slice | Run the worked example above, check every row and print preview. |
| Edge cases | Run npm test, clear a required field and check for an error. Cancel a reset and verify the entries remain. |
| Deployment | Publish only site over HTTPS. Repeat the example from the public URL, check the console and confirm the report prints. Roll back by redeploying the previous known good site folder. |

## Run and deploy

Use Node 22+ for tests and Python 3 for local hosting. There are no runtime dependencies.

```sh
npm test
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8080. For GitHub Pages select GitHub Actions under Settings → Pages, then run **Test and publish** manually from main. Pushes run tests only.

## Release and privacy

Review the possible timing gap alongside actual transaction dates; within-week timing can create shortfalls even when closing balances are positive. See the [deployment, data handling and recovery checklist](RELEASE.md).
