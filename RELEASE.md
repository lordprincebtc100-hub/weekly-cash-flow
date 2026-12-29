# Weekly Cash Flow release checklist

## Supported use

A standalone browser calculator for a single user. Within-week timing can create shortfalls even when closing balances are positive.

## Data handling

The host receives the page request and can log network metadata. Calculations run in this tab. The app has no account database, remote autosave or analytics SDK. Use anonymized inputs. Clear the form and close the tab on shared machines. Browser restoration, extensions, print queues and downloaded files are outside the app's control. No managed retention, backups or cross-device synchronization are provided.

## Before release

1. Run npm test with Node 24. Run the browser check from the repository root with Python Playwright installed and CHROME_BIN set to a local Chromium executable. Use `python3 tests/browser.py`. Set AXE_JS to a trusted local axe-core script for an optional accessibility scan.
2. Independently check a representative calculation. Test keyboard-only operation, zoom and a screen reader on the intended devices. Review text, units, data handling, support channel and jurisdiction-specific obligations with the service owner.
3. Publish the complete `site/` directory over HTTPS. Keep unrelated apps off the same origin where possible. If configurable, set X-Content-Type-Options to nosniff, Referrer-Policy to no-referrer and CSP frame-ancestors to 'none' as HTTP headers. Verify host settings separately. Use revalidation for unversioned files.
4. Test a clean session with the actual audience. Verify module loading, validation, output and the clear control. Check the browser console and monitor availability without collecting form data.

## Failure and recovery

If an incorrect result is reported, pause distribution and reproduce using synthetic data. For public reports use a minimal fictitious example. Report sensitive issues privately to the maintainer. Record the failing version and affected units. Revert the offending commit through review, rerun tests and redeploy all files from the last known good revision. Confirm the corrected result on the real URL before resuming distribution.
