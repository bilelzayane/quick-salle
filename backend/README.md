# Backend

This folder contains the FastAPI backend for the Quick Salle reservation application.

## Setup

1. Create a virtual environment:
   ```bash
   cd backend
   python -m venv venv
   ```

2. Activate the environment:
   - On Windows:
     ```bash
     venv\Scripts\activate
     ```
   - On macOS / Linux:
     ```bash
     source venv/bin/activate
     ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Copy `.env.example` to `.env` and update the values if needed.

## Environment variables

Use the `.env.example` file as a reference.

```env
DATABASE_URL=mysql+pymysql://root:@localhost:3306/reservation_salles
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Run the backend

Start the application with:

```bash
python main.py
```

The backend will be available at `http://localhost:8000`.

## API documentation

FastAPI automatically exposes API docs at:

- `http://localhost:8000/docs`
- `http://localhost:8000/redoc`
