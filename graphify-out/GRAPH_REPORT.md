# Graph Report - Smart-Ferti-AI  (2026-12-01)

## Corpus Check
- 17 files · ~12,945 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .csv 2, (none) 1, .pkl 1)

## Summary
- 129 nodes · 173 edges · 10 communities (7 shown, 3 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4d1ef96b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- server.js
- app.py
- package.json
- predictRoutes.test.js
- train.py
- pandas
- dependencies

## God Nodes (most connected - your core abstractions)
1. `preprocess_dataset()` - 8 edges
2. `validate_input()` - 7 edges
3. `main()` - 7 edges
4. `predict_fertilizer()` - 5 edges
5. `Fix: "Generate Recommendation" shows "engine not connected"` - 5 edges
6. `scripts` - 4 edges
7. `express` - 4 edges
8. `predict()` - 4 edges
9. `load_model()` - 4 edges
10. `Changes` - 4 edges

## Surprising Connections (you probably didn't know these)
- `Context` --references--> `validate_input()`  [INFERRED]
  .claude/plans/recommation-page-issues-generate-eventual-hearth.md → ml/predict.py
- `Tests` --references--> `validate_input()`  [INFERRED]
  .claude/plans/recommation-page-issues-generate-eventual-hearth.md → ml/predict.py
- `startServer()` --calls--> `connectDB()`  [EXTRACTED]
  backend/server.js → backend/config/database.js
- `predict()` --calls--> `validate_input()`  [EXTRACTED]
  ml/app.py → ml/predict.py

## Import Cycles
- None detected.

## Communities (10 total, 3 thin omitted)

### Community 0 - "server.js"
Cohesion: 0.10
Nodes (21): connectDB(), db, mysql, bcrypt, { db }, login(), register(), express (+13 more)

### Community 1 - "app.py"
Cohesion: 0.13
Nodes (15): 1. Backend: `backend/routes/predictRoutes.js` (new, ~25 lines) + mount in `backend/server.js`, 2. Frontend: `frontend/prediction.html`, Changes, Context, Fix: "Generate Recommendation" shows "engine not connected", Out of scope (call out, don't build), Tests, Verification (+7 more)

### Community 2 - "package.json"
Cohesion: 0.11
Nodes (17): author, description, devDependencies, nodemon, keywords, license, main, name (+9 more)

### Community 3 - "predictRoutes.test.js"
Cohesion: 0.13
Nodes (11): axios, express, predict(), router, assert, axios, fakeRes(), res (+3 more)

### Community 4 - "train.py"
Cohesion: 0.17
Nodes (7): create_preprocessor(), load_dataset(), main(), prepare_data(), save_model(), select_best_model(), train_models()

### Community 5 - "pandas"
Cohesion: 0.42
Nodes (8): clean_column_names(), handle_missing_values(), load_dataset(), preprocess_dataset(), remove_duplicates(), save_dataset(), validate_columns(), validate_numerical_values()

### Community 6 - "dependencies"
Cohesion: 0.25
Nodes (8): dependencies, axios, bcryptjs, cors, dotenv, express, jsonwebtoken, mysql2

## Knowledge Gaps
- **3 isolated node(s):** `dotenv`, `jsonwebtoken`, `nodemon`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 70 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `validate_input()` (e.g. with `Context` and `Tests`) actually correct?**
  _`validate_input()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `dotenv`, `jsonwebtoken`, `nodemon` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `server.js` be split into smaller, more focused modules?**
  _Cohesion score 0.10333333333333333 - nodes in this community are weakly interconnected._
- **Why does `axios` connect `predictRoutes.test.js` to `package.json`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `app.py` be split into smaller, more focused modules?**
  _Cohesion score 0.12648221343873517 - nodes in this community are weakly interconnected._
- **Why does `express` connect `server.js` to `package.json`, `predictRoutes.test.js`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._