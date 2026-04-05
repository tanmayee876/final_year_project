from pydantic import BaseModel
from typing import List, Optional


class DishModel(BaseModel):
    name: str = ""
    original_name: Optional[str] = ""
    description: Optional[str] = ""
    is_veg: Optional[bool] = True
    calories: Optional[int] = 0
    price: Optional[str] = ""
    ingredients: Optional[List[str]] = []
    recipe_steps: Optional[List[str]] = []
    cuisine_type: Optional[str] = ""
    cooking_time: Optional[int] = 0
    photo_url: Optional[str] = ""


class ScanResponse(BaseModel):
    scan_id: str
    dishes: List[DishModel]
    total_dishes: int
    created_at: str
    restaurant_name: Optional[str] = "Menu Scan"
    language: Optional[str] = "English"
