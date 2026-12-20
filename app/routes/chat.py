import re
from pydantic import BaseModel
from fastapi import APIRouter, HTTPException

from app.database import get_connection
from app.fraud_detection import detect_fraud
from app.hindsight_memory import recall_transaction

router = APIRouter()


class ChatRequest(BaseModel):
    question: str


@router.post("/chat")
async def chat(request: ChatRequest):

    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    transaction_id = re.search(
        r"\bTXN[A-Z0-9_-]+\b",
        question,
        re.IGNORECASE
    )

    transaction = None
    fraud_analysis = None

    if transaction_id:
        connection = get_connection()

        try:
            row = connection.execute(
                """
                SELECT * FROM transactions
                WHERE transaction_id = ?
                """,
                (transaction_id.group(0),)
            ).fetchone()

            if row:
                transaction = dict(row)
                fraud_analysis = detect_fraud(
                    transaction["amount"],
                    transaction["payment_method"]
                )
        finally:
            connection.close()

    memory_query = (
        transaction_id.group(0)
        if transaction_id
        else question
    )

    try:
        memories = await recall_transaction(memory_query)
    except Exception as error:
        print("Chat memory recall error:", error)
        memories = []

    if transaction:
        answer = (
            f"Transaction investigation: {transaction['transaction_id']}\n\n"
            f"Amount: {transaction['currency']} {transaction['amount']}\n"
            f"Merchant: {transaction['merchant']}\n"
            f"Payment method: {transaction['payment_method']}\n"
            f"Fraud status: {fraud_analysis['status']}\n"
            f"Risk score: {fraud_analysis['risk_score']}/100\n\n"
            f"Hindsight memories found: {len(memories)}"
        )

        if memories:
            answer += "\n\nRelated previous memories:\n"
            answer += "\n".join(
                f"- {memory}" for memory in memories[:5]
            )
        else:
            answer += "\nNo related Hindsight memories were found."

    elif memories:
        answer = (
            f"I found {len(memories)} related memory records.\n\n"
            + "\n".join(
                f"- {memory}" for memory in memories[:5]
            )
        )

    else:
        answer = (
            "I could not find a matching transaction or related memory. "
            "Please provide a valid transaction ID, such as TXN2003, "
            "or try a more specific investigation question."
        )

    return {
        "answer": answer,
        "transaction": transaction,
        "fraud_analysis": fraud_analysis,
        "memories_found": len(memories)
    }
