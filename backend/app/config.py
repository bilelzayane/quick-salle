import os
from pathlib import Path
from dotenv import load_dotenv

# Base directory of the backend project
BASE_DIR = Path(__file__).resolve().parents[1]

# Load the environment variables from the .env file located in the backend root
dotenv_path = BASE_DIR / '.env'
if dotenv_path.exists():
    load_dotenv(dotenv_path)
else:
    print(f"[Warning] .env file not found at {dotenv_path}. Falling back to default system/environment variables.")

# Database URL configuration
DATABASE_URL: str = os.getenv(
    "DATABASE_URL", 
    "mysql+pymysql://root:@localhost:3306/reservation-salles"
)

# JWT Signing Secret Key
SECRET_KEY: str = os.getenv(
    "SECRET_KEY", 
    "your-secret-key-change-in-production"
)

# JWT Token Cryptographic Algorithm
ALGORITHM: str = os.getenv("ALGORITHM", "HS256")

# Expiration period for JWT Access Tokens
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))
