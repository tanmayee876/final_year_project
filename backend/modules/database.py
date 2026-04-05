from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv
import os

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "menu2image")

try:
    client = MongoClient(MONGODB_URL, serverSelectionTimeoutMS=5000)
    client.server_info()
    db = client[DATABASE_NAME]
    scans_collection = db["scans"]
    print("✅ MongoDB connected successfully")
except Exception as e:
    print(f"⚠️ MongoDB connection failed: {e}")
    db = None
    scans_collection = None


def save_scan(scan_data: dict) -> str:
    try:
        if scans_collection is None:
            return "no-db"
        result = scans_collection.insert_one(scan_data)
        return str(result.inserted_id)
    except Exception as e:
        print(f"Save scan error: {e}")
        return "error"


def get_all_scans() -> list:
    try:
        if scans_collection is None:
            return []
        scans = list(scans_collection.find().sort("created_at", -1).limit(20))
        for scan in scans:
            scan["_id"] = str(scan["_id"])
        return scans
    except Exception as e:
        print(f"Get scans error: {e}")
        return []


def get_scan_by_id(scan_id: str) -> dict:
    try:
        if scans_collection is None:
            return None
        scan = scans_collection.find_one({"_id": ObjectId(scan_id)})
        if scan:
            scan["_id"] = str(scan["_id"])
        return scan
    except Exception as e:
        print(f"Get scan error: {e}")
        return None


def delete_scan(scan_id: str) -> bool:
    try:
        if scans_collection is None:
            return False
        result = scans_collection.delete_one({"_id": ObjectId(scan_id)})
        return result.deleted_count > 0
    except Exception as e:
        print(f"Delete scan error: {e}")
        return False
