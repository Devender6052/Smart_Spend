from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.expenses import router as expense_router
from routers.users import router as user_router
from routers.categories import router as category_router
from routers.dashboard import router as dashboard_router


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "SmartSpend Backend is running"
    }


app.include_router(expense_router)
app.include_router(user_router)
app.include_router(category_router)
app.include_router(dashboard_router)