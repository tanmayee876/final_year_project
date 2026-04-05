import requests
import os
from dotenv import load_dotenv

load_dotenv()

PEXELS_API_KEY = os.getenv("PEXELS_API_KEY", "")
PEXELS_URL = "https://api.pexels.com/v1/search"


def fetch_dish_photo(dish_name: str) -> str:
    """Fetch a real food photo from Pexels for a dish name"""
    try:
        if not PEXELS_API_KEY:
            print("⚠️ No Pexels API key found")
            return ""

        # Build search query
        query = f"{dish_name} food dish recipe"

        headers = {"Authorization": PEXELS_API_KEY}
        params = {
            "query": query,
            "per_page": 3,
            "orientation": "landscape",
            "size": "medium"
        }

        response = requests.get(
            PEXELS_URL,
            headers=headers,
            params=params,
            timeout=8
        )

        if response.status_code == 200:
            data = response.json()
            photos = data.get("photos", [])
            if photos:
                # Return medium size photo URL
                return photos[0]["src"]["medium"]

        print(f"⚠️ Pexels returned status {response.status_code} for {dish_name}")
        return ""

    except Exception as e:
        print(f"⚠️ Pexels error for {dish_name}: {e}")
        return ""
