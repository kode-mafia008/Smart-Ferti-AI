# Fix: "Generate Recommendation" shows "engine not connected"

## Context
The message is not a runtime error. It is hard-coded placeholder text. In
`frontend/prediction.html:788-830`, the submit handler validates the inputs and then only
un-hides `#predictionStatus` (lines 634-660). It never calls an API.
The pieces needed to connect it already exist but are not wired together:
- ML API: `ml/app.py` is a Flask app on `127.0.0.1:5001`. `POST /predict` returns `{success, recommended_fertilizer}`.
  It requires these keys: `Temperature, Humidity, Moisture, Nitrogen, Potassium, Phosphorous, Soil Type, Crop Type`
  (checked by `validate_input` in `ml/predict.py`).
- Node backend: `backend/server.js` runs on `:5000` and has only `/api/auth`. `axios` is already a dependency but is not used yet.
- **The form has a second gap: it has no Crop Type field.** The model requires one. Valid values come from the dataset:
  Barley, Cotton, Ground Nuts, Maize, Millets, Oil seeds, Paddy, Pulses, Sugarcane, Tobacco, Wheat.

Flow after the fix: browser → Node `POST /api/predict` → Flask `POST /predict` → the result appears on the page.
The request goes through the backend, not straight to Flask. The page then needs only one API origin, which matches `auth.js`, and the ML server stays internal.

## Changes

### 1. Backend: `backend/routes/predictRoutes.js` (new, ~25 lines) + mount in `backend/server.js`
- `router.post("/", ...)`: forward `req.body` with
  `axios.post(process.env.ML_API_URL || "http://127.0.0.1:5001/predict", req.body)`.
- On success, send back Flask's JSON unchanged.
- On a Flask 4xx, pass through its status and `{success:false, error}` so validation messages reach the user.
- On connection refused, return 503 `{success:false, error:"Recommendation engine is unavailable."}`.
- Mount it in `server.js`: `app.use("/api/predict", require("./routes/predictRoutes"));`
- Add `ML_API_URL=http://127.0.0.1:5001/predict` to `backend/.env`.
- Skipped: auth on this route. The current auth only stores the session on the client, with no token middleware. Note this as a follow-up.

### 2. Frontend: `frontend/prediction.html`
- Add a required `<select id="cropType">` next to Soil Type. Copy the soil `<select>` markup (lines ~354-363) and give it the 11 crop options above.
- Submit handler: keep the existing checks. Then replace the "Show Prototype Status" block with:
  - Disable the button and set its text to "Generating…".
  - `fetch("http://localhost:5000/api/predict", {method:"POST", headers JSON, body})`, where `body` maps the form fields to model keys
    (`phosphorus` → `"Phosphorous"`, `soilType` → `"Soil Type"`, `cropType` → `"Crop Type"`).
  - On success, show the result panel with the fertilizer name.
  - On error, show the panel in error style with `data.error` (or "Could not reach server").
  - Re-enable the button in `finally`.
- Rewrite the `#predictionStatus` box: drop the "not connected" text. Use a heading and a `<p id="predictionResult">`. Show it green for success and red for errors by switching classes. Add `role="status"` / `aria-live="polite"`.
- Leave the reset handler as is. It already hides the panel.

### Out of scope (call out, don't build)
- Saving predictions to MySQL for history.html and the dashboard counters. This is a separate feature.
- JWT-protected predict route.

## Tests
- `backend`: add `node:test` + a stubbed axios test for `predictRoutes`. Cover success pass-through, Flask 400 pass-through, and ML down → 503.
  Add `"test": "node --test"` to `package.json`. No new dependency.
- `ml`: no change. `validate_input` is already used.

## Verification
1. `cd ml && python app.py`. It should log "model loaded" on :5001.
2. `cd backend && npm run dev`. Then run
   `curl -X POST localhost:5000/api/predict -H 'Content-Type: application/json' -d '{"Temperature":26,"Humidity":52,"Moisture":38,"Soil Type":"Sandy","Crop Type":"Maize","Nitrogen":37,"Potassium":0,"Phosphorous":0}'`
   and expect `Urea` (this is the first row of the dataset).
3. Open `frontend/prediction.html`, fill in the form, and click Generate. The fertilizer name should appear.
4. Stop Flask and click again. A red "engine unavailable" message should appear.
5. `cd backend && npm test`.
6. Run `graphify update .` and write the memory note at `.claude/memory/` (none exists yet).
