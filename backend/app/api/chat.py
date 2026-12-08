from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from ..core.database import get_db
from ..models import User, ChatMessage
from ..schemas.schemas import ChatRequest, ChatResponse
from ..services.chatbot_service import ChatbotService
from .deps import get_current_user_optional, get_current_user

router = APIRouter(prefix="/chat", tags=["Chatbot Assistant"])

@router.post("", response_model=ChatResponse)
def send_chat_message(
    req: ChatRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    user_id = current_user.id if current_user else None

    # Get grounded / hybrid response
    response = ChatbotService.answer_query(
        db=db,
        message=req.message,
        user_id=user_id,
        language=req.language,
        conversation_id=req.conversation_id or "default"
    )

    # If logged in, store conversation
    if user_id:
        try:
            # Store user message
            user_msg = ChatMessage(
                user_id=user_id,
                conversation_id=req.conversation_id or "default",
                role="user",
                message=req.message.strip(),
                intent=response.intent
            )
            db.add(user_msg)

            # Store assistant response
            bot_msg = ChatMessage(
                user_id=user_id,
                conversation_id=req.conversation_id or "default",
                role="assistant",
                message=response.reply,
                intent=response.intent
            )
            db.add(bot_msg)
            db.commit()
        except Exception as e:
            db.rollback()
            print(f"Error saving chat log: {e}")

    return response

@router.get("/history/{conversation_id}")
def get_chat_history(
    conversation_id: str = "default",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    messages = db.query(ChatMessage).filter_by(
        user_id=current_user.id,
        conversation_id=conversation_id
    ).order_by(ChatMessage.created_at.asc()).limit(50).all()

    return [
        {
            "id": m.id,
            "role": m.role,
            "message": m.message,
            "intent": m.intent,
            "created_at": m.created_at
        }
        for m in messages
    ]
