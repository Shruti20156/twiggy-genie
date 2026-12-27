# Twiggy Genie

AI-assisted food discovery and ordering with a React web app, Express/MongoDB commerce API, and remote MCP server.

## Dataset
The included challenge dataset contains 120 restaurants, 3,000 dishes, and 40 sample intents in `dataset/twiggy_genie_v1/`.

## Requirements
- Node.js 20+
- MongoDB (local or Atlas)
- Gemini API key for the conversational Genie

## Setup
1. Copy `.env.example` to `.env` and set `MONGO_URI`, a strong `JWT_SECRET`, and `GEMINI_API_KEY`.
2. Install backend dependencies: `npm install`.
3. Seed the challenge data: `npm run seed`.
4. Start the API: `npm run dev` (port 5000).
5. In another terminal, install and start MCP: `cd mcp-server && npm install`, then `npm start` (port 5001).
6. In another terminal, copy `frontend/.env.example` to `frontend/.env`, run `npm install`, then `npm run dev`.

## Evaluation token
`POST /api/eval/token` accepts `{ "diet":"veg", "allergens":["peanut"], "city":"Bengaluru", "budget":500 }` and returns a fresh 24-hour bearer token. Use it as `Authorization: Bearer <token>` for MCP requests.

## Remote MCP
The Streamable HTTP endpoint is `POST http://localhost:5001/mcp`. Send `Authorization: Bearer <token>` and the standard MCP JSON-RPC request body. The MCP server forwards that user's token to the commerce API; the API scopes all reads and writes to the JWT user.

### Required tools
`search_restaurants`, `get_menu`, `add_to_cart`, `view_cart`, `preview_order`, `place_order`, `track_order`, `cancel_order`.

## Order safety
- Diet and allergen rules are enforced by the API, not only by the language model.
- Restaurant availability and current dish prices are rechecked during checkout.
- `preview_order` creates a confirmation ID valid for five minutes.
- `place_order` requires that ID and only succeeds for the same user while it is unexpired.
- Orders above ₹2,000 require `high_value_confirmed: true` after an additional explicit user confirmation.

## Evaluation
Run `npm run eval` after starting the API and setting the environment. The runner creates fresh evaluation profiles from the supplied intent set and reports request success and latency. It is a smoke/evaluation harness; review each result and do not present its metrics as a guarantee of model quality.

## Security before deployment
Never commit `.env`, API keys, database credentials, JWT secrets, `node_modules`, build output, or `.git` history. Rotate any credentials that were previously included in a shared archive. Deploy the API and MCP service over HTTPS and configure CORS for the real frontend origin.
