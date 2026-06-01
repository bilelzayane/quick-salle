# Quick Salle - Room Reservation System

This repository contains the source code for QuickSalle, a modern room reservation and management solution featuring a FastAPI (Python) backend and a React + TypeScript frontend.

## Project Structure

```
.
├── backend/              # FastAPI backend
│   ├── app/              # Backend application package
│   ├── main.py           # Backend entrypoint
│   ├── requirements.txt  # Python dependencies
│   ├── .env.example      # Backend environment variables example
│   └── README.md         # Detailed backend setup guide
├── frontend/             # React + TypeScript frontend
│   ├── src/              # React source code
│   ├── package.json      # Node.js dependencies and scripts
│   ├── vite.config.ts    # Vite configuration
│   ├── .env.example      # Frontend environment variables example
│   └── README.md         # Detailed frontend setup guide
├── INSTALLATION.md       # Comprehensive installation and configuration guide
├── DEBUGGING.md          # Debugging guide with Chrome DevTools
├── TEST_ACCOUNTS.md      # List of pre-registered test accounts
├── RAPPORT.md            # Complete application design report
└── quick-salle.sql       # Database schema and seed data
```

---

## Quick Start (Express Installation)

To launch the project quickly on your local machine, follow these 3 simple steps.

### Step 1: Database Setup
1. Enable the MySQL module on your local server (e.g., using XAMPP).
2. Open phpMyAdmin (`http://localhost/phpmyadmin`) and create a new database named `reservation-salles`.
3. Select the database and import the `quick-salle.sql` file located at the root of the project.
   *(Command line alternative)*:
   ```bash
   mysql -u root -p reservation-salles < quick-salle.sql
   ```

### Step 2: Backend Setup (FastAPI)
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   # On Windows
   python -m venv venv
   venv\Scripts\activate

   # On macOS / Linux
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create your local configuration file by copying the template:
   ```bash
   # On macOS / Linux / PowerShell / Git Bash:
   cp .env.example .env

   # On Windows Command Prompt (cmd):
   copy .env.example .env
   ```
5. Start the development server:
   ```bash
   python main.py
   ```
   The backend will be available at `http://localhost:8000`.

### Step 3: Frontend Setup (React)
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the packages:
   ```bash
   npm install
   ```
3. Create your local configuration file if you wish to override the API endpoint:
   ```bash
   # On macOS / Linux / PowerShell / Git Bash:
   cp .env.example .env

   # On Windows Command Prompt (cmd):
   copy .env.example .env
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:3000`.

---

## Test Accounts

To log in to the application during your tests, you can use the following pre-registered credentials:

### Administrator Account
- **Email**: `admin@reservation.com`
- **Password**: `password`

### Client Accounts
- **Email**: `jean.dupont@email.com` (or `marie.martin@email.com`, `pierre.bernard@email.com`)
- **Password**: `password`

*Note: All test accounts share the same default password (`password`). If the login fails, execute `python generate_password.py "password"` in the backend, then update the target user's password field in MySQL.*

---

## API Documentation

Once the backend server is running, you can explore and interactively test all REST API routes using the auto-generated documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

---

## Notes & Troubleshooting

### Python 3.13 Incompatibilities
If you are using Python 3.13 and encounter issues at startup:
- **pydantic-core error**: requirements.txt has been updated to use a dynamic version range `pydantic[email]>=2.5.0,<3.0.0` so that pip can automatically install pre-compiled wheels, avoiding Cargo/Rust build errors.
- **SQLAlchemy AssertionError**: If you see an error related to `TypingOnly` upon starting the server, upgrade SQLAlchemy to a compatible version (2.0.45+) by running:
  ```bash
  pip install --upgrade "sqlalchemy>=2.0.23,<3.0.0"
  ```

### Git Security
Never commit your local `.env` files or virtual environment folders (`venv/`, `node_modules/`). They are securely excluded in the root `.gitignore` file.
