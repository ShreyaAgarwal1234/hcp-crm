from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db, Interaction
from schemas import InteractionCreate, InteractionUpdate, InteractionResponse, ChatMessage
from agent.graph import run_agent
from typing import List
import json

router = APIRouter(prefix="/api/interactions", tags=["interactions"])


@router.post("/", response_model=InteractionResponse)
def create_interaction(payload: InteractionCreate, db: Session = Depends(get_db)):
    """Create a new interaction directly (form submission)"""
    from datetime import datetime
    interaction = Interaction(
        **payload.dict(),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    return interaction


@router.get("/", response_model=List[InteractionResponse])
def get_all_interactions(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    """Get all interactions"""
    return db.query(Interaction).order_by(Interaction.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{interaction_id}", response_model=InteractionResponse)
def get_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Get a specific interaction by ID"""
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.put("/{interaction_id}", response_model=InteractionResponse)
def update_interaction(interaction_id: int, payload: InteractionUpdate, db: Session = Depends(get_db)):
    """Update an existing interaction"""
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    from datetime import datetime
    update_data = payload.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(interaction, key, value)
    interaction.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(interaction)
    return interaction


@router.delete("/{interaction_id}")
def delete_interaction(interaction_id: int, db: Session = Depends(get_db)):
    """Delete an interaction"""
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(interaction)
    db.commit()
    return {"message": "Interaction deleted successfully"}


@router.post("/chat/message")
def chat_with_agent(payload: ChatMessage):
    """Send a message to the LangGraph AI agent"""
    try:
        result = run_agent(
            user_message=payload.message,
            conversation_history=payload.conversation_history
        )
        return {
            "response": result["response"],
            "tool_calls_made": result["tool_calls_made"],
            "status": "success"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {str(e)}")


@router.get("/hcp/{hcp_name}/history")
def get_hcp_history_endpoint(hcp_name: str, db: Session = Depends(get_db)):
    """Get interaction history for a specific HCP"""
    interactions = (
        db.query(Interaction)
        .filter(Interaction.hcp_name.ilike(f"%{hcp_name}%"))
        .order_by(Interaction.created_at.desc())
        .all()
    )
    return {"hcp_name": hcp_name, "total": len(interactions), "interactions": interactions}
