# Frontend

This folder contains the React + TypeScript frontend for the Quick Salle reservation application.

## Setup

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Create a `.env` file from `.env.example` if you want to override the default API base URL.

## Environment variables

Use the `.env.example` file as a reference.

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## Run the frontend

Start the development server with:

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`.

## Notes

- The frontend sends API requests to the backend using `VITE_API_BASE_URL`.
- If no value is provided, the default is `/api`.
- Do not commit `.env` files.
