from fastapi import APIRouter
from agents.orchestrator_agent import route_request

router = APIRouter()

@router.post("/chat")
def chat(data: dict):
    user_message = data.get("message", "")
    response = route_request(user_message)

    return {
        "user_message": user_message,
        "response": response
    }