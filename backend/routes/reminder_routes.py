from fastapi import APIRouter

router = APIRouter()

reminders = []

@router.get("/reminders")
def get_reminders():
    return reminders

@router.post("/reminders")
def create_reminder(reminder: dict):
    reminders.append(reminder)
    return {
        "message": "Reminder created successfully",
        "reminder": reminder
    }