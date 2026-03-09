from langchain_core.tools import tool
from sqlalchemy.orm import Session
from database import SessionLocal, Interaction
from langchain_groq import ChatGroq
import json
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# Initialize Groq LLM
llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0.3,
    groq_api_key=os.getenv("GROQ_API_KEY")
)


# ─────────────────────────────────────────────
# TOOL 1: Log Interaction
# ─────────────────────────────────────────────
@tool
def log_interaction(
    hcp_name: str,
    interaction_type: str,
    date: str,
    time: str,
    attendees: str = "",
    topics_discussed: str = "",
    materials_shared: str = "",
    samples_distributed: str = "",
    sentiment: str = "Neutral",
    outcomes: str = "",
    follow_up_actions: str = "",
    raw_notes: str = ""
) -> str:
    """
    Log a new HCP (Healthcare Professional) interaction to the database.
    Uses LLM to auto-summarize and extract entities from raw notes if provided.
    Returns the interaction ID and AI-generated summary.
    """
    ai_summary = ""
    ai_suggested_followups = ""

    # Use LLM to extract info from raw notes if provided
    if raw_notes:
        prompt = f"""You are a pharma CRM assistant. Analyze these interaction notes and return ONLY valid JSON:

Notes: {raw_notes}

Return this exact JSON structure:
{{
  "summary": "2-3 sentence summary of the interaction",
  "key_topics": ["topic1", "topic2"],
  "sentiment": "Positive or Neutral or Negative",
  "suggested_follow_ups": ["action1", "action2", "action3"],
  "hcp_name_extracted": "doctor name if mentioned",
  "interaction_type_extracted": "Meeting or Call or Email or Conference"
}}"""
        try:
            response = llm.invoke(prompt)
            raw = response.content.strip()
            # Clean JSON
            if "```json" in raw:
                raw = raw.split("```json")[1].split("```")[0].strip()
            elif "```" in raw:
                raw = raw.split("```")[1].split("```")[0].strip()
            parsed = json.loads(raw)
            ai_summary = parsed.get("summary", "")
            ai_suggested_followups = json.dumps(parsed.get("suggested_follow_ups", []))
            if not sentiment or sentiment == "Neutral":
                sentiment = parsed.get("sentiment", "Neutral")
            if not hcp_name and parsed.get("hcp_name_extracted"):
                hcp_name = parsed["hcp_name_extracted"]
            if not topics_discussed and parsed.get("key_topics"):
                topics_discussed = ", ".join(parsed["key_topics"])
        except Exception as e:
            ai_summary = f"Could not parse AI summary: {str(e)}"

    # Save to DB
    db: Session = SessionLocal()
    try:
        interaction = Interaction(
            hcp_name=hcp_name,
            interaction_type=interaction_type,
            date=date,
            time=time,
            attendees=attendees,
            topics_discussed=topics_discussed,
            materials_shared=materials_shared,
            samples_distributed=samples_distributed,
            sentiment=sentiment,
            outcomes=outcomes,
            follow_up_actions=follow_up_actions,
            ai_summary=ai_summary,
            ai_suggested_followups=ai_suggested_followups,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        return json.dumps({
            "status": "success",
            "interaction_id": interaction.id,
            "message": f"Interaction with {hcp_name} logged successfully.",
            "ai_summary": ai_summary,
            "ai_suggested_followups": ai_suggested_followups
        })
    except Exception as e:
        db.rollback()
        return json.dumps({"status": "error", "message": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# TOOL 2: Edit Interaction
# ─────────────────────────────────────────────
@tool
def edit_interaction(
    interaction_id: int,
    hcp_name: str = None,
    interaction_type: str = None,
    date: str = None,
    time: str = None,
    attendees: str = None,
    topics_discussed: str = None,
    materials_shared: str = None,
    samples_distributed: str = None,
    sentiment: str = None,
    outcomes: str = None,
    follow_up_actions: str = None
) -> str:
    """
    Edit/update an existing HCP interaction by its ID.
    Only the fields that are provided will be updated.
    Returns confirmation with updated fields.
    """
    db: Session = SessionLocal()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return json.dumps({"status": "error", "message": f"Interaction ID {interaction_id} not found."})

        updated_fields = []
        if hcp_name is not None:
            interaction.hcp_name = hcp_name
            updated_fields.append("hcp_name")
        if interaction_type is not None:
            interaction.interaction_type = interaction_type
            updated_fields.append("interaction_type")
        if date is not None:
            interaction.date = date
            updated_fields.append("date")
        if time is not None:
            interaction.time = time
            updated_fields.append("time")
        if attendees is not None:
            interaction.attendees = attendees
            updated_fields.append("attendees")
        if topics_discussed is not None:
            interaction.topics_discussed = topics_discussed
            updated_fields.append("topics_discussed")
        if materials_shared is not None:
            interaction.materials_shared = materials_shared
            updated_fields.append("materials_shared")
        if samples_distributed is not None:
            interaction.samples_distributed = samples_distributed
            updated_fields.append("samples_distributed")
        if sentiment is not None:
            interaction.sentiment = sentiment
            updated_fields.append("sentiment")
        if outcomes is not None:
            interaction.outcomes = outcomes
            updated_fields.append("outcomes")
        if follow_up_actions is not None:
            interaction.follow_up_actions = follow_up_actions
            updated_fields.append("follow_up_actions")

        interaction.updated_at = datetime.utcnow()
        db.commit()
        return json.dumps({
            "status": "success",
            "message": f"Interaction {interaction_id} updated successfully.",
            "updated_fields": updated_fields
        })
    except Exception as e:
        db.rollback()
        return json.dumps({"status": "error", "message": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# TOOL 3: Get HCP History
# ─────────────────────────────────────────────
@tool
def get_hcp_history(hcp_name: str, limit: int = 10) -> str:
    """
    Retrieve the interaction history for a specific HCP (Healthcare Professional).
    Returns a list of past interactions sorted by most recent first.
    """
    db: Session = SessionLocal()
    try:
        interactions = (
            db.query(Interaction)
            .filter(Interaction.hcp_name.ilike(f"%{hcp_name}%"))
            .order_by(Interaction.created_at.desc())
            .limit(limit)
            .all()
        )
        if not interactions:
            return json.dumps({"status": "success", "message": f"No interactions found for {hcp_name}.", "data": []})

        result = []
        for i in interactions:
            result.append({
                "id": i.id,
                "hcp_name": i.hcp_name,
                "interaction_type": i.interaction_type,
                "date": i.date,
                "time": i.time,
                "topics_discussed": i.topics_discussed,
                "sentiment": i.sentiment,
                "outcomes": i.outcomes,
                "ai_summary": i.ai_summary,
                "created_at": str(i.created_at)
            })
        return json.dumps({"status": "success", "count": len(result), "data": result})
    except Exception as e:
        return json.dumps({"status": "error", "message": str(e)})
    finally:
        db.close()


# ─────────────────────────────────────────────
# TOOL 4: Analyze Sentiment
# ─────────────────────────────────────────────
@tool
def analyze_sentiment(interaction_text: str, hcp_name: str = "") -> str:
    """
    Use the LLM to deeply analyze the sentiment and engagement level of an HCP interaction.
    Provides actionable insights on the HCP's attitude toward the product/company.
    """
    prompt = f"""You are a pharmaceutical sales analytics expert. Analyze the following HCP interaction and return ONLY valid JSON.

HCP Name: {hcp_name or 'Unknown'}
Interaction Notes: {interaction_text}

Return this exact JSON:
{{
  "overall_sentiment": "Positive or Neutral or Negative",
  "sentiment_score": 0.85,
  "engagement_level": "High or Medium or Low",
  "key_concerns": ["concern1", "concern2"],
  "positive_signals": ["signal1", "signal2"],
  "prescribing_intent": "Likely or Unlikely or Neutral",
  "recommended_approach": "Brief recommendation for next interaction",
  "risk_flags": ["flag1"]
}}"""
    try:
        response = llm.invoke(prompt)
        raw = response.content.strip()
        if "```json" in raw:
            raw = raw.split("```json")[1].split("```")[0].strip()
        elif "```" in raw:
            raw = raw.split("```")[1].split("```")[0].strip()
        parsed = json.loads(raw)
        return json.dumps({"status": "success", "analysis": parsed})
    except Exception as e:
        return json.dumps({"status": "error", "message": f"Sentiment analysis failed: {str(e)}"})


# ─────────────────────────────────────────────
# TOOL 5: Suggest Follow-Up Actions
# ─────────────────────────────────────────────
@tool
def suggest_followup_actions(
    hcp_name: str,
    interaction_summary: str,
    product_discussed: str = "",
    sentiment: str = "Neutral"
) -> str:
    """
    Generate AI-powered follow-up action recommendations for a field rep after an HCP interaction.
    Takes into account the sentiment, product discussed, and interaction summary.
    """
    prompt = f"""You are an expert pharma sales coach. Based on the interaction below, suggest follow-up actions for the field representative. Return ONLY valid JSON.

HCP: {hcp_name}
Product Discussed: {product_discussed or 'General'}
Sentiment: {sentiment}
Interaction Summary: {interaction_summary}

Return this exact JSON:
{{
  "immediate_actions": [
    {{"action": "action description", "deadline": "Within 24hrs", "priority": "High"}}
  ],
  "short_term_actions": [
    {{"action": "action description", "deadline": "Within 1 week", "priority": "Medium"}}
  ],
  "long_term_actions": [
    {{"action": "action description", "deadline": "Within 1 month", "priority": "Low"}}
  ],
  "materials_to_send": ["brochure1", "clinical data"],
  "suggested_meeting_topics": ["topic1", "topic2"],
  "escalation_needed": false,
  "escalation_reason": ""
}}"""
    try:
        response = llm.invoke(prompt)
        raw = response.content.strip()
        if "```json" in raw:
            raw = raw.split("```json")[1].split("```")[0].strip()
        elif "```" in raw:
            raw = raw.split("```")[1].split("```")[0].strip()
        parsed = json.loads(raw)
        return json.dumps({"status": "success", "follow_up_plan": parsed})
    except Exception as e:
        return json.dumps({"status": "error", "message": f"Follow-up suggestion failed: {str(e)}"})


# Export all tools
ALL_TOOLS = [
    log_interaction,
    edit_interaction,
    get_hcp_history,
    analyze_sentiment,
    suggest_followup_actions,
]
