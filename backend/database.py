from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base ,sessionmaker
from sqlalchemy.engine import URL
import os
from dotenv import load_dotenv
load_dotenv()
DATABASE_URL = URL.create(
    "mysql+pymysql",
    username="root",
    password=os.getenv("DB_PASSWORD"),
    host="localhost",
    database="smartspend_db",
)

engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)
Base = declarative_base()

with engine.connect() as connection:
    result = connection.execute(text("SELECT 1"))
    print(result.fetchone())