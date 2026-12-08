import os
from dotenv import load_dotenv
import pandas as pd
import mysql.connector
load_dotenv()

# MySQL connection
connection = mysql.connector.connect(
    host="localhost",
    user="root",
    password=os.getenv("DB_PASSWORD"),
    database="smartspend_db",
    port=3306
)

# Extract data
query = "SELECT * FROM expenses"
df = pd.read_sql(query, connection)

connection.close()


# -------------------------
# DATA QUALITY CHECKS
# -------------------------

# Convert expense_date to datetime
df["expense_date"] = pd.to_datetime(df["expense_date"])

print("Missing values:")
print(df.isnull().sum())

print("\nDuplicate rows:")
print(df.duplicated().sum())

print("\nData types:")
print(df.dtypes)


# Amount validation
print("\nInvalid amounts:")
print("Missing amount:", df["amount"].isnull().sum())
print("Negative amount:", (df["amount"] < 0).sum())
print("Zero amount:", (df["amount"] == 0).sum())


# -------------------------
# ANALYTICS TRANSFORMATIONS
# -------------------------

# Total spending
total_spending = df["amount"].sum()

print("\nTotal spending:", total_spending)


# Category-wise spending
category_spending = df.groupby("category_id")["amount"].sum()

print("\nCategory-wise spending:")
print(category_spending)


# Average expense
average_expense = df["amount"].mean()

print("\nAverage expense:", average_expense)


# Monthly spending
monthly_spending = (
    df.groupby(df["expense_date"].dt.to_period("M"))["amount"]
    .sum()
)

print("\nMonthly spending:")
print(monthly_spending)