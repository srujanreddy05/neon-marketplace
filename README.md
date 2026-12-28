# NEON: International Export & Import Marketplace

A B2B product discovery and sourcing page, built as the Products page assignment for the Klanvision Full-Stack Developer Internship.

- **Live site:** https://neon-klanvision.vercel.app
- **API:** https://neon-marketplace.onrender.com

The API runs on a free plan, so the first request after a quiet period can take about a minute.

## Features

- Product search, categories, filters, comparison, wishlist and recently viewed products
- Quotation, bulk purchase and sourcing enquiries with file upload and enquiry tracking
- Buyer, supplier and admin accounts with dashboards
- Supplier verification and product approval before public listing
- Trade information, including Incoterms, documents, payment and logistics
- Trade Cost Helper: shows who pays freight, insurance and duty under an Incoterm

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express, Mongoose, JWT, Multer
- **Database:** MongoDB Atlas
- **Hosting:** Vercel (frontend), Render (backend)

## Run locally

Backend:

```bash
cd server
npm install
```

Create `server/.env`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
```

```bash
node src/seed.js    # load demo data
npm start
```

Frontend, in a second terminal:

```bash
cd client
npm install
npm run dev
```

The frontend uses `http://localhost:5000` by default. Set `VITE_API_URL` to use another API.

To make a registered user an admin, run `node src/make-admin.js user@example.com` inside `server`.

## Main API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/products`, `/api/products/:id` | List and view products |
| GET | `/api/categories`, `/api/suppliers`, `/api/stats` | Catalogue data |
| POST | `/api/enquiries` | Submit an enquiry |
| GET | `/api/enquiries/track` | Track an enquiry |
| POST | `/api/auth/register-buyer`, `/api/auth/register-supplier`, `/api/auth/login` | Accounts |
| GET | `/api/buyer/dashboard`, `/api/supplier/dashboard`, `/api/admin/dashboard` | Dashboards |

## Demo data and limitations

- Seeded products and suppliers are fictional demo records, not real companies.
- Prices are indicative and are not confirmed quotations.
- AI Mode uses keyword matching.
- Demo products do not have photographs yet.
- Uploaded files are stored on the server disk and can be lost when the hosting service restarts or redeploys.
