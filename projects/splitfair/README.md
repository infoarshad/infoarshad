# SplitFair

**A local-first group expense and settlement calculator.**

Splitting a trip or dinner by hand often leads to disputed rounding and unnecessary transfers. SplitFair calculates exact minor-unit equal shares and suggests transfers that settle each person's balance.

## Use
1. Download this directory and open `index.html` in a modern browser.
2. Add a group with unique names and choose a currency.
3. Enter each shared expense and who paid. The settlement table updates immediately.
4. Download a plain-text summary or clear your data.

The example loads a three-person trip. No registration or server is required.

## Design
- Integer minor-unit monetary arithmetic (two decimal places), avoiding floating-point rounding errors in settlement.
- Equal sharing per expense; remainder minor units rotate with expense order. The order can affect who receives a one-cent remainder.
- Greedy largest-debtor/creditor settlement, not a proof of globally minimum transactions.
- LocalStorage draft persistence where the browser allows; no network calls; text rendered through safe DOM methods.
- Maximum 50 participants and 1,000 expenses. Supports INR, USD, EUR and GBP, with no exchange conversion.
- No real payment initiation, percentage/custom splits, accounting reports, or financial advice.

## Test
Run `node test.js` (Node built-in assertions; no dependencies). Tests cover decimal parsing, exact rounding, invalid inputs, balance conservation and 99 reconciliation scenarios.

## Files
`index.html` is the interface, `app.js` wires forms and persistence, `core.js` is the pure calculation layer and `styles.css` styles the responsive page.

AI-assisted development by Arshad (@infoarshad); original educational portfolio prototype. MIT license.
