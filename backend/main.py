from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routers.menu import router as menu_router

app = FastAPI(
    title="Menu2Image API",
    description="AI-powered menu analyzer — scan any menu photo and get dish photos, descriptions, veg/non-veg, calories, ingredients and recipes.",
    version="1.0.0"
)

# CORS — allow React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all routes under /api
app.include_router(menu_router, prefix="/api", tags=["Menu"])


@app.get("/")
def root():
    return {
        "message": "Menu2Image API is running!",
        "docs": "http://localhost:8000/docs",
        "version": "1.0.0",
        "endpoints": [
            "POST /api/analyze-menu",
            "GET  /api/history",
            "GET  /api/scan/{id}",
            "DELETE /api/scan/{id}",
            "GET  /api/restaurant-search?name=..."
        ]
    }
