import mysql.connector
import os
from dotenv import load_dotenv
load_dotenv()
connection = mysql.connector.connect(
    host="localhost",
    user="root",
    password=os.getenv("DB_PASSWORD"),
    database="smartspend_db",
    port=3306
)

print("MySQL connection successful!")

connection.close()