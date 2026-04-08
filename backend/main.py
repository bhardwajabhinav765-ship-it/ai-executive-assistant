from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import users_collection, tasks_collection
from auth import hash_password, verify_password, create_access_token

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Models
# -----------------------------
class UserRegister(BaseModel):
    username: str
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class Task(BaseModel):
    title: str
    priority: str
    status: str
    username: str


# -----------------------------
# Register API
# -----------------------------
@app.post("/register")
def register(user: UserRegister):
    existing_user = users_collection.find_one({"username": user.username})

    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")

    hashed_password = hash_password(user.password)

    users_collection.insert_one({
        "username": user.username,
        "password": hashed_password
    })

    return {
        "message": "User registered successfully"
    }


# -----------------------------
# Login API
# -----------------------------
@app.post("/login")
def login(user: UserLogin):
    db_user = users_collection.find_one({"username": user.username})

    if not db_user:
        raise HTTPException(status_code=400, detail="Invalid username")

    if not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=400, detail="Invalid password")

    token = create_access_token({"sub": user.username})

    return {
        "message": "Login successful",
        "token": token,
        "username": user.username
    }


# -----------------------------
# Create Task API
# -----------------------------
@app.post("/tasks")
def create_task(task: Task):
    tasks_collection.insert_one(task.dict())

    return {
        "message": "Task created successfully"
    }


# -----------------------------
# Get Tasks By Username
# -----------------------------
@app.get("/tasks/{username}")
def get_tasks(username: str):
    tasks = list(
        tasks_collection.find(
            {"username": username},
            {"_id": 0}
        )
    )

    return tasks


# -----------------------------
# Update Task API
# -----------------------------
@app.put("/tasks/{task_title}")
def update_task(task_title: str, task: Task):
    tasks_collection.update_one(
        {
            "title": task_title,
            "username": task.username
        },
        {
            "$set": {
                "title": task.title,
                "priority": task.priority,
                "status": task.status,
                "username": task.username
            }
        }
    )

    return {
        "message": "Task updated successfully"
    }


# -----------------------------
# Delete Task API
# -----------------------------
@app.delete("/tasks/{task_title}/{username}")
def delete_task(task_title: str, username: str):
    tasks_collection.delete_one({
        "title": task_title,
        "username": username
    })

    return {
        "message": "Task deleted successfully"
    }