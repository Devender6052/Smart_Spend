from datetime import date

from pydantic import BaseModel, Field, field_validator


class ExpenseCreate(BaseModel):
    category_id: int
    amount: float = Field(gt=0)
    description: str
    expense_date: date
    @field_validator("expense_date")
    @classmethod
    def validate_expense_date(cls, value):
        if value > date.today():
            raise ValueError("Expense date cannot be in the future")
        return value


class ExpenseUpdate(BaseModel):
    category_id: int
    amount: float = Field(gt=0)
    description: str
    expense_date: date
    @field_validator("expense_date")
    @classmethod
    def validate_expense_date(cls, value):
        if value > date.today():
            raise ValueError("Expense date cannot be in the future")
        return value