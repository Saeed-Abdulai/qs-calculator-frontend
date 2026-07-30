# QS Materials & Quantities Calculator — Frontend

React + Vite + Tailwind frontend for the construction materials calculator.
Talks to the `qs-calculator-backend` API.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Make sure the backend is running first (default `http://localhost:5000`).
Set `VITE_API_URL` in `.env` if your backend runs elsewhere (e.g. after deploying to Render).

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

## Adding a new trade or field

Add an entry to `src/config/tradeFields.js` with the field list, and a matching
calculator function on the backend (`src/calculators/`) - the form renders itself
from that config, no extra UI code needed.

## Deployment

Deploy to Vercel like your other frontend projects. Set `VITE_API_URL` as an
environment variable in Vercel pointing to your deployed Render backend URL.
