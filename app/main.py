import time
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.routes.transactions import router
from app.routes.chat import router as chat_router
from app.database import create_table

app = FastAPI(
    title="GhostLedger AI",
    description="AI-powered Financial Fraud Detection System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.perf_counter()
    print(f"[HTTP] -> {request.method} {request.url.path}")
    response = await call_next(request)
    elapsed = time.perf_counter() - start
    print(f"[HTTP] <- {request.method} {request.url.path} {response.status_code} ({elapsed:.2f}s)")
    return response


create_table()

app.include_router(router)
app.include_router(chat_router)

@app.get("/")
def home():
    return {
        "message": "GhostLedger AI Backend is Running!"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }

@app.get("/about")
def about():
    return {
        "project": "GhostLedger AI",
        "purpose": "Financial Fraud Detection"
    }
