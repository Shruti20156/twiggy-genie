# Submission checklist

- [ ] Set production `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY` as deployment secrets.
- [ ] Rotate credentials that were present in any previously shared `.env` or Git history.
- [ ] Deploy API and MCP service with HTTPS; configure `MCP_URL` and `API_URL`.
- [ ] Seed the database and verify 120 restaurants and 3,000 dishes.
- [ ] Verify `POST /api/eval/token` returns a fresh bearer token.
- [ ] Connect MCP Inspector to `/mcp` with `Authorization: Bearer <token>`.
- [ ] Confirm all eight required tools appear and work with the test token.
- [ ] Test an allergen rejection, a diet rejection, a closed restaurant, an expired preview, a cross-user order ID, and a high-value order.
- [ ] Run `npm run eval` and preserve the generated report.
- [ ] Build the frontend with `npm run build`.
- [ ] Record a short demo showing discovery, menu, cart, preview, explicit confirmation, placement, and tracking.
- [ ] Upload the required source/repository and live endpoint details to the official competition portal before its deadline.
- [ ] Complete the AI walkthrough/interview after submission when invited.
