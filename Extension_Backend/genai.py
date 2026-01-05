from google import genai
from google.genai import types
from pydantic import BaseModel
from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException
from verifications import update_user_verifications,validate_user_has_credits


# 1. Setup
client = genai.Client(api_key="AIzaSyB9Od7aC8pd19CgvEeEjbGfGv7DwOVsrQo")

# Define the structure for Pass 2
from pydantic import BaseModel
from typing import List

from pydantic import BaseModel
from typing import List

class Source(BaseModel):
    title: str
    url: str

class ClaimResult(BaseModel):
    claim: str
    verdict: str # True, False, Mixed, or Unverified
    confidence_score: int # Changed to int (1-100) per your prompt
    summary: str
    sources: List[Source] # Now a list of objects, not just strings

class ParagraphReport(BaseModel):
    results: List[ClaimResult]


def verify_with_two_pass(text:str,user_id: str,db:Session):
    if not validate_user_has_credits(db, user_id):
        raise HTTPException(status_code=403, detail="Insufficient verification credits.")
    print(f"--- Pass 1: Researching '{text}' ---")
    
    # PASS 1: The Researcher (No JSON mode, but has Search)
    researcher_prompt = f"Fact-check this text thoroughly using Google Search, break it down into unique,standalone claims. Please focus your checks on reputed sources only and provide the url's for each claim: {text}"
    
    pass1_response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=researcher_prompt,
        config=types.GenerateContentConfig(
            tools=[types.Tool(google_search=types.GoogleSearch())],
            thinking_config=types.ThinkingConfig(include_thoughts=True, thinking_budget=1000)
        )
    )
    raw_research = pass1_response.text
    print(raw_research)
    # 2. Extract the Grounding Metadata (The URLs)
    # We create a mapping of the research and the actual links found
    sources = []
    metadata = pass1_response.candidates[0].grounding_metadata
    if metadata.grounding_chunks:
        for chunk in metadata.grounding_chunks:
            if chunk.web:
                sources.append({"title": chunk.web.title, "url": chunk.web.uri})
    print(f"--- Pass 2: Formatting Results ---")

    # PASS 2: The Formatter (JSON Mode enabled, no Search needed)
    formatter_prompt = f"""
    Turn the following research into a structured JSON object.
    Match each claim to the most relevant 'VERIFIED SOURCE LINKS'
    Verdict should be "True", "False", or "Mixed".
    Confidence score should be an integer between 1 and 100.
    Research: {raw_research}
    VERIFIED SOURCE LINKS:{sources}
    """
    
    pass2_response = client.models.generate_content(
        model="gemini-2.5-flash-lite", # Use 'lite' to save money on pass 2
        contents=formatter_prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_json_schema=ParagraphReport.model_json_schema(),
            thinking_config=types.ThinkingConfig(include_thoughts=False)
        )
    )
    # Pass the JSON string directly into the model's validator
    report = ParagraphReport.model_validate_json(pass2_response.text)
    print(report)
    update_user_verifications(db,user_id, -1)
    return report

# Execute
