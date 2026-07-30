# QS Materials & Quantities Calculator — Frontend

React + Vite + Tailwind frontend for the construction materials calculator.
Talks to the `qs-calculator-backend` API.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

## How it works

1. **Calculators tab** — pick a trade (Excavation, Concrete, Blockwork, Steel, Roofing,
   Tiling, Painting, Electrical, Plumbing), enter dimensions/specs, hit Calculate.
   Dropdowns (block type/size, paint type, tile size, rebar size, etc.) are pulled live
   from the backend's `materials-config` endpoint, so editing
   `qs-calculator-backend/src/config/materials.js` updates the UI automatically.
2. Click **"+ Add to BOQ"** to push the calculated line items into the running Bill of
   Quantities (kept in React context, `src/context/BoqContext.jsx`).
3. **BOQ tab** — shows every item added across all trades. Enter a unit cost (GHS) for
   each distinct material, click **Compile Costs** to get quantities x rate = amount,
   plus a project total.
4. Save the costed BOQ as a project, or export directly to **PDF** or **Excel**.

## Project structure

```
src/
├── api/client.js              # all backend API calls
├── context/BoqContext.jsx     # accumulated BOQ line items (the "cart")
├── config/tradeFields.js      # form field definitions per trade
├── components/TradeCalculatorForm.jsx  # generic calculator form renderer
├── pages/CalculatorsPage.jsx  # trade calculator tab
├── pages/BoqPage.jsx          # BOQ, rates, cost compilation, export
└── App.jsx                    # tab navigation shell
```



