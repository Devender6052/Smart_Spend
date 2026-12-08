import os
from dotenv import load_dotenv
import pandas as pd
import mysql.connector

load_dotenv()

def extract():
    connection = mysql.connector.connect(
        host="localhost",
        user="root",
        password=os.getenv("DB_PASSWORD"),
        database="smartspend_db",
        port=3306
    )

    query = "SELECT * FROM expenses"
    df = pd.read_sql(query, connection)

    connection.close()

    return df


def transform(df):

    # Date conversion
    df["expense_date"] = pd.to_datetime(df["expense_date"])

    # Data quality checks
    print("Missing values:")
    print(df.isnull().sum())

    print("\nDuplicate rows:", df.duplicated().sum())

    print("\nInvalid amounts:")
    print("Missing:", df["amount"].isnull().sum())
    print("Negative:", (df["amount"] < 0).sum())
    print("Zero:", (df["amount"] == 0).sum())

    # Analytics
    total_spending = df["amount"].sum()

    category_spending = (
        df.groupby("category_id")["amount"].sum()
    )

    average_expense = df["amount"].mean()

    monthly_spending = (
        df.groupby(df["expense_date"].dt.to_period("M"))["amount"]
        .sum()
    )

    return total_spending, category_spending, average_expense, monthly_spending


# ETL Pipeline

print("Starting SmartSpend ETL...\n")

df = extract()

print("Data extracted successfully.\n")

total, category, average, monthly = transform(df)

print("\n----- SMARTSPEND ANALYTICS -----")

print("\nTotal Spending:", total)

print("\nCategory-wise Spending:")
print(category)

print("\nAverage Expense:", average)

print("\nMonthly Spending:")
print(monthly)

print("\nETL Pipeline completed successfully!")