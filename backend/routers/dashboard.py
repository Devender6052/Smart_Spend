from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date
from database import SessionLocal
from models import Expense, User, Category
from services.security import get_current_user

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/summary")
def dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = date.today()

    total_expense = db.query(
        func.sum(Expense.amount)
    ).filter(
        Expense.user_id == current_user.id
    ).scalar()

    monthly_expense = db.query(
        func.sum(Expense.amount)
    ).filter(
        Expense.user_id == current_user.id,
        func.year(Expense.expense_date) == today.year,
        func.month(Expense.expense_date) == today.month
    ).scalar()

    category_expenses=db.query(
        Category.name,
        func.sum(Expense.amount)
    ).join(
        Category,
        Expense.category_id == Category.id
    ).filter(
        Expense.user_id == current_user.id
    ).group_by(
        Category.name
    ).all()

    category_wise={
        category_name: float(total)
        for category_name, total in category_expenses
    }

    monthly_breakdown = db.query(
        func.month(Expense.expense_date).label("month"),
        func.sum(Expense.amount).label("total")
    ).filter(
        Expense.user_id == current_user.id,
        func.year(Expense.expense_date) == today.year
    ).group_by(
        func.month(Expense.expense_date)
    ).order_by(
        func.month(Expense.expense_date)
    ).all()

    monthly_data = [
        {
            "month": date(today.year, month, 1).strftime("%B"),
            "total": float(total)
        }
        for month, total in monthly_breakdown
    ]

    recent_expenses = db.query(
        Expense.description,
        Expense.amount,
        Category.name,
        Expense.expense_date
    ).join(
        Category,
        Expense.category_id == Category.id
    ).filter(
        Expense.user_id == current_user.id
    ).order_by(
        Expense.created_at.desc()
    ).limit(5).all()
    recent_expenses_data = [
        {
            "description": description,
            "amount": float(amount),
            "category": category_name,
            "expense_date": expense_date
        }
        for description, amount, category_name, expense_date in recent_expenses
    ]

    return {
        "total_expense": total_expense or 0,
        "monthly_expense": monthly_expense or 0,
        "category_wise": category_wise,
        "monthly_breakdown": monthly_data,
        "recent_expenses": recent_expenses_data
    }