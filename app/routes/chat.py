import re
from datetime import datetime
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect

from app.database import get_connection
from app.fraud_detection import detect_fraud
from app.hindsight_memory import recall_transaction
from app.groq_client import generate_chat_response

router = APIRouter()


class ChatRequest(BaseModel):
    question: str


def _get_db_summary() -> dict:
    connection = get_connection()
    try:
        rows = connection.execute(
            "SELECT * FROM transactions ORDER BY id DESC"
        ).fetchall()
        txns = [dict(row) for row in rows]
    finally:
        connection.close()

    suspicious_count = sum(
        1
        for t in txns
        if detect_fraud(t["amount"], t["payment_method"])["status"] == "Suspicious"
    )
    return {
        "total": len(txns),
        "suspicious": suspicious_count,
        "recent": txns[:5],
    }


def _build_live_welcome() -> str:
    today_str = datetime.now().strftime("%B %d, %Y")
    summary = _get_db_summary()
    total = summary["total"]
    suspicious = summary["suspicious"]
    recent_ids = ", ".join(t["transaction_id"] for t in summary["recent"][:3])

    if total == 0:
        return (
            f"Session initialized on {today_str}. "
            "No transactions are currently recorded in the ledger. "
            "Submit a transaction or ask an audit question to begin."
        )

    return (
        f"Session initialized on {today_str}. "
        f"Live ledger status: {total} recorded transaction(s), "
        f"{suspicious} flagged as suspicious. "
        f"Latest IDs: {recent_ids}."
    )


async def _run_agent_turn(question: str) -> dict:
    transaction_id = re.search(
        r"\bTXN[A-Z0-9_-]+\b",
        question,
        re.IGNORECASE,
    )

    transaction = None
    fraud_analysis = None

    if transaction_id:
        connection = get_connection()
        try:
            row = connection.execute(
                """
                SELECT * FROM transactions
                WHERE UPPER(transaction_id) = UPPER(?)
                """,
                (transaction_id.group(0),),
            ).fetchone()

            if row:
                transaction = dict(row)
                fraud_analysis = detect_fraud(
                    transaction["amount"],
                    transaction["payment_method"],
                )
        finally:
            connection.close()

    memory_query = transaction_id.group(0) if transaction_id else question

    try:
        memories = await recall_transaction(memory_query)
    except Exception as error:
        print(f"[Chat Error] Hindsight recall failed: {error}")
        raise RuntimeError(f"Hindsight memory recall failed: {error}") from error

    db_summary = _get_db_summary()

    try:
        answer = await generate_chat_response(
            user_message=question,
            transaction=transaction,
            fraud_analysis=fraud_analysis,
            memories=memories,
            db_summary=db_summary,
        )
    except Exception as error:
        print(f"[Chat Error] Groq LLM failed: {error}")
        raise RuntimeError(f"Groq LLM request failed: {error}") from error

    return {
        "answer": answer,
        "transaction": transaction,
        "fraud_analysis": fraud_analysis,
        "memories_found": len(memories),
    }


@router.get("/chat/welcome")
def get_welcome():
    return {"message": _build_live_welcome()}


@router.post("/chat")
async def chat(request: ChatRequest):
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question.",
        )

    try:
        return await _run_agent_turn(question)
    except RuntimeError as error:
        raise HTTPException(status_code=502, detail=str(error))


@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    try:
        await websocket.send_json({
            "type": "welcome",
            "text": _build_live_welcome(),
        })

        while True:
            payload = await websocket.receive_json()
            question = str(payload.get("question", "")).strip()

            if not question:
                await websocket.send_json({
                    "type": "error",
                    "detail": "Please enter a question.",
                })
                continue

            await websocket.send_json({"type": "typing", "status": True})

            try:
                result = await _run_agent_turn(question)
                await websocket.send_json({
                    "type": "message",
                    "answer": result["answer"],
                    "transaction": result["transaction"],
                    "fraud_analysis": result["fraud_analysis"],
                    "memories_found": result["memories_found"],
                })
            except Exception as error:
                print(f"[WebSocket Chat Error] {error}")
                await websocket.send_json({
                    "type": "error",
                    "detail": str(error),
                })
            finally:
                await websocket.send_json({"type": "typing", "status": False})

    except WebSocketDisconnect:
        print("[WebSocket] Client disconnected from /ws/chat")
