# 🍔 Twiggy Genie — AI-Powered Food Discovery & Ordering

\<p align="center"> An intelligent food discovery and ordering platform powered by Gemini AI and Model Context Protocol (MCP). \</p>

\<p align="center"> \<img src="[https://img.shields.io/badge/React-Frontend-blue?logo=react](https://img.shields.io/badge/React-Frontend-blue?logo=react)" /> \<img src="[https://img.shields.io/badge/Node.js-Backend-green?logo=node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)" /> \<img src="[https://img.shields.io/badge/MongoDB-Database-brightgreen?logo=mongodb](https://img.shields.io/badge/MongoDB-Database-brightgreen?logo=mongodb)" /> \<img src="[https://img.shields.io/badge/Gemini-AI-orange?logo=googlegemini](https://img.shields.io/badge/Gemini-AI-orange?logo=googlegemini)" /> \<img src="[https://img.shields.io/badge/MCP-Integrated-purple](https://img.shields.io/badge/MCP-Integrated-purple)" /> \</p>

---

## 🌟 About the Project

**Twiggy Genie** is an AI-assisted food ordering platform designed to make food discovery simple, personalized, and convenient.

Users can interact with an AI-powered food assistant to discover restaurants, explore menus, manage their cart, preview orders, and track deliveries.

The platform combines conversational AI with backend-enforced ordering rules to provide a safer and more personalized food ordering experience.

## ✨ Key Features

- 🤖 **AI Food Assistant** – Conversational food discovery powered by Gemini.
- 🍽️ **Restaurant Discovery** – Search and explore restaurants.
- 🥗 **Personalized Recommendations** – Filter food based on dietary preferences.
- 🚫 **Allergen Awareness** – Apply allergen restrictions during food discovery and ordering.
- 🛒 **Smart Cart Management** – Add dishes and manage cart items.
- 📦 **Order Preview & Tracking** – Preview orders before confirmation and track placed orders.
- 🔐 **Secure Authentication** – User registration, login, and protected API routes.
- 🔌 **MCP Integration** – Exposes food-ordering operations through Model Context Protocol tools.
- ⚠️ **Order Safety** – Additional explicit confirmation for orders exceeding ₹2,000.

## 🛠️ Tech Stack

| Layer          | Technologies                 |
| -------------- | ---------------------------- |
| Frontend       | React, Vite, CSS             |
| Backend        | Node.js, Express.js          |
| Database       | MongoDB, Mongoose            |
| AI             | Google Gemini API            |
| AI Integration | Model Context Protocol (MCP) |
| Authentication | JWT                          |
| API Testing    | Evaluation scripts           |

## 🏗️ Project Architecture

```text
              USER
                |
                v
       REACT FRONTEND
                |
                v
        EXPRESS API SERVER
                |
          +-----+------+
          |            |
          v            v
       MONGODB      GEMINI AI
          |            |
          |            v
          |       GENIE ASSISTANT
          |
          v
      ORDER SERVICES
          |
          v
      MCP SERVER
          |
          v
   AI TOOL INTEGRATION
```

The application uses a React frontend, an Express-based commerce API, MongoDB for persistent data, Gemini for conversational assistance, and an MCP server to expose food-ordering operations as tools.

See [ARCHITECTURE.md](ARCHITECTURE.md) for more details.

## 🔌 MCP Tools

Twiggy Genie exposes the following tools:

| Tool                 | Description                |
| -------------------- | -------------------------- |
| `search_restaurants` | Discover restaurants       |
| `get_menu`           | Retrieve restaurant menus  |
| `add_to_cart`        | Add dishes to cart         |
| `view_cart`          | View cart contents         |
| `preview_order`      | Preview an order           |
| `place_order`        | Confirm and place an order |
| `track_order`        | Track an order             |
| `cancel_order`       | Cancel an order            |

## 🧪 Evaluation

The backend evaluation runner was tested successfully.

| Metric                |    Result |
| --------------------- | --------: |
| Sample intents tested |        25 |
| Passed                |        25 |
| Failed                |         0 |
| Safety violations     |         0 |
| Average API latency   | 152.29 ms |

_These results represent the API evaluation runner, not a complete independent evaluation of conversational AI quality._

## 📂 Project Structure

```text
twiggy-genie/
│
├── config/
├── controllers/
├── dataset/
├── evals/
├── frontend/
├── mcp-server/
├── middleware/
├── models/
├── routes/
├── services/
│
├── .env.example
├── ARCHITECTURE.md
├── README.md
├── package.json
├── seed.js
└── server.js
```

## ⚙️ Getting Started

### Prerequisites

- Node.js 20 or later
- MongoDB Atlas or local MongoDB
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/Shruti20156/twiggy-genie.git
cd twiggy-genie
```

### 2. Configure environment variables

Create `.env` files using the provided examples:

- Root `.env.example`
- `frontend/.env.example`
- `mcp-server/.env.example`

Add your own credentials locally. Never upload actual `.env` files.

### 3. Install backend dependencies

```bash
npm install
```

### 4. Seed the database

```bash
npm run seed
```

### 5. Start the backend

```bash
npm run dev
```

Backend runs on:

`http://localhost:5000`

### 6. Start the MCP server

Open another terminal:

```bash
cd mcp-server
npm install
npm start
```

MCP endpoint:

`http://localhost:5001/mcp`

### 7. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

`http://localhost:5173`

## 🔒 Security

- JWT-based authentication.
- User-scoped order and cart operations.
- Backend-enforced dietary and allergen restrictions.
- Order preview confirmation with expiry.
- Additional confirmation for high-value orders.
- Environment variables used for sensitive credentials.

## 🚀 Future Improvements

- Real-time delivery location tracking.
- Payment gateway integration.
- More advanced AI recommendations.
- Restaurant partner dashboard.
- Improved mobile responsiveness.

## 🤖 AI Usage Disclosure

Gemini AI is integrated into Twiggy Genie to support conversational food discovery and recommendations. AI assistance was also used during development. The application logic, integration, testing, and final implementation should be reviewed and understood by the project author.

## 👩‍💻 Author

**Shruti Solanke**

GitHub: [@Shruti20156](https://github.com/Shruti20156)

---

\<p align="center">
&#x20; ⭐ If you find Twiggy Genie interesting, consider starring the repository!
\</p>
