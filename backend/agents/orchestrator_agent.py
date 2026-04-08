from agents.task_agent import task_agent
from agents.reminder_agent import reminder_agent
from agents.notes_agent import notes_agent

def route_request(user_message):
    message = user_message.lower()

    if "task" in message:
        return task_agent(user_message)

    elif "remind" in message:
        return reminder_agent(user_message)

    elif "note" in message:
        return notes_agent(user_message)

    else:
        return "Sorry, I do not understand"