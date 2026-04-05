import os
import json
import base64
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# Vision models to try in order
VISION_MODELS = [
    "meta-llama/llama-4-maverick-17b-128e-instruct",
    "meta-llama/llama-4-scout-17b-16e-instruct",
    "llava-v1.5-7b-4096-preview",
]

# Text models for fallback
TEXT_MODEL = "llama3-70b-8192"


def build_prompt(language: str) -> str:
    return f"""You are an expert restaurant menu analyzer.

Extract ALL food dishes from this menu and return a JSON array.

For EACH dish include:
- name: dish name in {language}
- original_name: dish name as written on menu
- description: 2 sentence description of the dish in {language}
- is_veg: true if vegetarian, false if non-vegetarian
- calories: estimated calories as integer (example: 350)
- price: price as shown on menu including currency symbol
- ingredients: array of 5 main ingredients in {language}
- recipe_steps: array of 4 simple cooking steps in {language}
- cuisine_type: cuisine type (example: North Indian)
- cooking_time: estimated cooking time as integer in minutes

IMPORTANT RULES:
1. Return ONLY a valid JSON array — no explanation, no markdown, no backticks
2. If you cannot read the menu clearly, still try your best
3. Every field must be present for every dish
4. is_veg must be boolean true or false

Example output format:
[
  {{
    "name": "Butter Chicken",
    "original_name": "Butter Chicken",
    "description": "Creamy tomato curry with tender chicken. Rich in aromatic spices and butter.",
    "is_veg": false,
    "calories": 450,
    "price": "280",
    "ingredients": ["Chicken", "Butter", "Tomato", "Cream", "Garam Masala"],
    "recipe_steps": ["Marinate chicken in yogurt", "Cook chicken in butter", "Add tomato sauce and simmer", "Add cream and serve"],
    "cuisine_type": "North Indian",
    "cooking_time": 45
  }}
]"""


def parse_json_response(text: str) -> list:
    """Safely extract JSON array from LLM response"""
    text = text.strip()

    # Remove markdown code blocks if present
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0].strip()
    elif "```" in text:
        text = text.split("```")[1].split("```")[0].strip()

    # Find JSON array
    start = text.find("[")
    end = text.rfind("]") + 1

    if start == -1 or end == 0:
        raise ValueError("No JSON array found in response")

    json_str = text[start:end]
    dishes = json.loads(json_str)

    if not isinstance(dishes, list):
        raise ValueError("Response is not a list")

    return dishes


def analyze_menu_image(image_bytes: bytes, image_mime: str, language: str = "English") -> list:
    """Send menu image directly to vision LLM"""
    image_base64 = base64.b64encode(image_bytes).decode("utf-8")
    prompt = build_prompt(language)
    last_error = None

    for model in VISION_MODELS:
        try:
            print(f"Trying vision model: {model}")
            response = client.chat.completions.create(
                model=model,
                max_tokens=4000,
                temperature=0.1,
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:{image_mime};base64,{image_base64}"
                                }
                            },
                            {
                                "type": "text",
                                "text": prompt
                            }
                        ]
                    }
                ]
            )
            text = response.choices[0].message.content or ""
            dishes = parse_json_response(text)
            print(f"✅ Vision model {model} returned {len(dishes)} dishes")
            return dishes
        except Exception as e:
            print(f"⚠️ Model {model} failed: {e}")
            last_error = e
            continue

    print(f"❌ All vision models failed. Last error: {last_error}")
    return []


def analyze_menu_text(ocr_text: str, language: str = "English") -> list:
    """Analyze menu from OCR extracted text"""
    if not ocr_text or len(ocr_text.strip()) < 10:
        return []

    prompt = f"""{build_prompt(language)}

Here is the menu text extracted via OCR:

{ocr_text}

Extract all dishes from the above text and return the JSON array."""

    try:
        print(f"Trying text model: {TEXT_MODEL}")
        response = client.chat.completions.create(
            model=TEXT_MODEL,
            max_tokens=4000,
            temperature=0.1,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )
        text = response.choices[0].message.content or ""
        dishes = parse_json_response(text)
        print(f"✅ Text model returned {len(dishes)} dishes")
        return dishes
    except Exception as e:
        print(f"❌ Text model failed: {e}")
        return []
