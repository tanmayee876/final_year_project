from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from datetime import datetime
import asyncio

from modules.ocr import extract_text_from_image
from modules.llm import analyze_menu_image, analyze_menu_text
from modules.pexels import fetch_dish_photo
from modules.database import save_scan, get_all_scans, get_scan_by_id, delete_scan

router = APIRouter()


@router.post("/analyze-menu")
async def analyze_menu(
    file: UploadFile = File(...),
    language: str = Form(default="English"),
    restaurant_name: str = Form(default="Menu Scan")
):
    """
    Main endpoint — upload menu photo, get dish details back
    Step 1: Try Groq Vision LLM directly on image
    Step 2: If fails, use Tesseract OCR then Groq text model
    Step 3: Fetch Pexels photo for each dish
    Step 4: Save to MongoDB
    """
    try:
        # Read image bytes
        image_bytes = await file.read()
        image_mime = file.content_type or "image/jpeg"

        if not image_bytes:
            raise HTTPException(status_code=400, detail="Empty file uploaded")

        print(f"📸 Received image: {file.filename}, size: {len(image_bytes)} bytes")

        # STEP 1 — Groq Vision LLM (most accurate)
        print("🤖 Step 1: Trying Groq Vision LLM...")
        dishes = await asyncio.to_thread(
            analyze_menu_image, image_bytes, image_mime, language
        )

        # STEP 2 — OCR fallback if vision fails
        if not dishes:
            print("📖 Step 2: Vision failed, trying Tesseract OCR...")
            ocr_text = await asyncio.to_thread(extract_text_from_image, image_bytes)

            if ocr_text:
                print(f"📄 OCR extracted {len(ocr_text)} characters")
                dishes = await asyncio.to_thread(
                    analyze_menu_text, ocr_text, language
                )
            else:
                print("⚠️ OCR extracted no text")

        # Check if we got dishes
        if not dishes:
            raise HTTPException(
                status_code=422,
                detail="Could not detect any dishes. Please try a clearer menu photo with good lighting."
            )

        print(f"✅ Found {len(dishes)} dishes")

        # STEP 3 — Fetch Pexels photos in parallel
        print("🖼️ Step 3: Fetching dish photos from Pexels...")

        async def fetch_photo_for_dish(dish: dict) -> dict:
            dish_name = dish.get("name", "") or dish.get("original_name", "")
            if dish_name:
                photo_url = await asyncio.to_thread(fetch_dish_photo, dish_name)
                dish["photo_url"] = photo_url
            else:
                dish["photo_url"] = ""
            return dish

        enriched_dishes = await asyncio.gather(
            *[fetch_photo_for_dish(dish) for dish in dishes]
        )
        enriched_dishes = list(enriched_dishes)

        # STEP 4 — Save to MongoDB
        print("💾 Step 4: Saving to MongoDB...")
        scan_data = {
            "restaurant_name": restaurant_name,
            "language": language,
            "dishes": enriched_dishes,
            "total_dishes": len(enriched_dishes),
            "created_at": datetime.utcnow().isoformat()
        }
        scan_id = await asyncio.to_thread(save_scan, scan_data)

        print(f"✅ Scan saved with ID: {scan_id}")

        return {
            "scan_id": scan_id,
            "dishes": enriched_dishes,
            "total_dishes": len(enriched_dishes),
            "created_at": scan_data["created_at"],
            "restaurant_name": restaurant_name,
            "language": language
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Analyze menu error: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.get("/history")
async def get_history():
    """Get all past scans"""
    try:
        scans = await asyncio.to_thread(get_all_scans)
        history = []
        for scan in scans:
            dishes_preview = [
                d.get("name", "") for d in scan.get("dishes", [])[:3]
                if d.get("name")
            ]
            history.append({
                "scan_id": scan.get("_id", ""),
                "restaurant_name": scan.get("restaurant_name", "Menu Scan"),
                "total_dishes": scan.get("total_dishes", 0),
                "created_at": scan.get("created_at", ""),
                "dishes_preview": dishes_preview,
                "language": scan.get("language", "English")
            })
        return history
    except Exception as e:
        print(f"❌ History error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/scan/{scan_id}")
async def get_scan(scan_id: str):
    """Get a single scan by ID"""
    try:
        scan = await asyncio.to_thread(get_scan_by_id, scan_id)
        if not scan:
            raise HTTPException(status_code=404, detail="Scan not found")
        return scan
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/scan/{scan_id}")
async def delete_scan_route(scan_id: str):
    """Delete a scan"""
    try:
        deleted = await asyncio.to_thread(delete_scan, scan_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Scan not found")
        return {"message": "Scan deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/restaurant-search")
async def search_restaurant(name: str):
    """Search restaurant using OpenStreetMap Nominatim — free, no API key"""
    try:
        import requests as req
        url = "https://nominatim.openstreetmap.org/search"
        params = {
            "q": name,
            "format": "json",
            "limit": 6,
            "addressdetails": 1
        }
        headers = {"User-Agent": "Menu2Image-App/1.0"}
        response = req.get(url, params=params, headers=headers, timeout=8)

        if response.status_code == 200:
            results = response.json()
            restaurants = []
            for r in results:
                restaurants.append({
                    "name": r.get("display_name", "").split(",")[0],
                    "address": r.get("display_name", ""),
                    "lat": float(r.get("lat", 0)),
                    "lon": float(r.get("lon", 0)),
                    "type": r.get("type", "place")
                })
            return restaurants
        return []
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/health")
async def health():
    """Health check"""
    return {"status": "healthy", "message": "Menu2Image API is running"}
