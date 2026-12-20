import time
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from app.routes.transactions import router
from app.routes.chat import router as chat_router
from app.database import create_table, get_connection
from app.groq_client import check_groq_health
from app.hindsight_memory import check_hindsight_health


@asynccontextmanager
async def lifespan(_app: FastAPI):
    create_table()
    print("[Startup] SQLite database initialized.")

    try:
        groq_info = await check_groq_health()
        print(f"[Startup] Groq LLM API: CONNECTED (model={groq_info['model']})")
    except Exception as error:
        print(f"[Startup] Groq LLM API: FAILED -> {error}")

    try:
        hindsight_info = await check_hindsight_health()
        print(f"[Startup] Hindsight Memory: CONNECTED (bank_id={hindsight_info['bank_id']})")
    except Exception as error:
        print(f"[Startup] Hindsight Memory: FAILED -> {error}")

    yield


app = FastAPI(
    title="GhostLedger AI",
    description="AI-powered Financial Fraud Detection System",
    version="1.0.0",
    lifespan=lifespan,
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


app.include_router(router)
app.include_router(chat_router)


@app.get("/")
def home():
    return {
        "message": "GhostLedger AI Backend is Running!"
    }


@app.get("/health")
async def health(response: Response):
    services = {}
    all_ok = True

    try:
        conn = get_connection()
        conn.execute("SELECT 1").fetchone()
        conn.close()
        services["database"] = {"status": "connected"}
    except Exception as error:
        services["database"] = {"status": "error", "detail": str(error)}
        all_ok = False

    try:
        services["groq"] = await check_groq_health()
    except Exception as error:
        services["groq"] = {"status": "error", "detail": str(error)}
        all_ok = False

    try:
        services["hindsight"] = await check_hindsight_health()
    except Exception as error:
        services["hindsight"] = {"status": "error", "detail": str(error)}
        all_ok = False

    if not all_ok:
        response.status_code = 503

    return {
        "status": "healthy" if all_ok else "degraded",
        "services": services,
    }


@app.get("/about")
def about():
    return {
        "project": "GhostLedger AI",
        "purpose": "Financial Fraud Detection"
    }
