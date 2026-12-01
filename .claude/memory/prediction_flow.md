---
name: prediction-flow
description: How the Generate Recommendation button reaches the ML model (FE -> Node proxy -> Flask)
metadata:
  type: project
---

Flow: `frontend/prediction.html` submit → `POST http://localhost:5000/api/predict` (Node, `backend/routes/predictRoutes.js`) → axios → Flask `POST $ML_API_URL` (default `http://127.0.0.1:5001/predict`, `ml/app.py`).

- Payload keys must match `FEATURE_COLUMNS` in `ml/predict.py`: Temperature, Humidity, Moisture, Nitrogen, Potassium, Phosphorous (sic), Soil Type, Crop Type.
- Proxy passes Flask 4xx errors through; ML down → 503.
- Run both servers: `cd ml && python app.py` (needs `pip install -r requirements.txt`) and `cd backend && npm run dev`.
- Tests: `cd backend && npm test` (node:test, stubs `axios.post`).

**Why:** added 2026-12-01; the page previously had a placeholder "engine not connected" message and no Crop Type field.
**How to apply:** follow-ups not done yet: persisting predictions to MySQL for history/dashboard, and auth on `/api/predict` (auth is client-side session only, no JWT middleware).
