import pandas as pd
import mysql.connector

connection = mysql.connector.connect(
    host="localhost",
    user="root",
    password="DEvgujjar@123",
    database="smartspend_db",
    port=3306
)

query = "SELECT * FROM expenses"

df = pd.read_sql(query, connection)

print(df)

connection.close()