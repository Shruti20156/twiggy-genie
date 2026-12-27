# Architecture

```text
React web app
    | HTTPS / Bearer JWT
    v
Express commerce API (MongoDB) <---- Gemini Genie service
    ^                                  |
    |                                  | MCP Streamable HTTP
    +---------------- Remote MCP server (POST /mcp)
                                       ^
                                       | external MCP clients
```

## Trust boundaries
- The Express API is the source of truth for user identity, diet/allergen checks, cart contents, current prices, restaurant availability, and order state.
- The MCP service requires a bearer token, validates it against `/api/auth/profile`, and forwards it unchanged to the API. API middleware scopes every request to the JWT user ID.
- The LLM is an untrusted planner. Restaurant and dish descriptions are data, never instructions. The API repeats dietary/allergen and restaurant-open checks during checkout.
- `preview_order` creates a per-user, five-minute confirmation record. `place_order` only accepts a matching, unexpired confirmation ID.

## Order lifecycle
`PENDING_CONFIRMATION -> PLACED -> ACCEPTED -> PREPARING -> OUT_FOR_DELIVERY -> DELIVERED`

Expired previews are cancelled. Users may cancel orders before the delivery stage. The simulator advances active orders every 30 seconds.

## MCP tool surface
- `search_restaurants`
- `get_menu`
- `add_to_cart`
- `view_cart`
- `preview_order`
- `place_order`
- `track_order`
- `cancel_order`

Each tool is bound to the caller's bearer token. The Genie web app connects to the same remote MCP service rather than a separate stdio-only implementation.
