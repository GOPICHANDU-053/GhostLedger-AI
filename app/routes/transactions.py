from fastapi import APIRouter, HTTPException
from app.models.transaction import Transaction
from app.database import get_connection
from app.fraud_detection import detect_fraud
from app.hindsight_memory import remember_transaction, recall_transaction

router = APIRouter()


@router.post("/transactions")
async def create_transaction(transaction: Transaction):

    fraud_result = detect_fraud(
        transaction.amount,
        transaction.payment_method
    )

    connection = get_connection()

    try:
        connection.execute(
            """
            INSERT INTO transactions
            (transaction_id, amount, currency, merchant, payment_method)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                transaction.transaction_id,
                transaction.amount,
                transaction.currency,
                transaction.merchant,
                transaction.payment_method
            )
        )
        connection.commit()

    except Exception:
        connection.rollback()
        raise HTTPException(
            status_code=400,
            detail="Transaction could not be saved. Check transaction ID."
        )

    finally:
        connection.close()

    memory_status = "failed"
    hindsight_error = None

    try:
        memory_content = (
            f"Transaction ID: {transaction.transaction_id}. "
            f"Amount: {transaction.amount} {transaction.currency}. "
            f"Merchant: {transaction.merchant}. "
            f"Payment method: {transaction.payment_method}. "
            f"Fraud status: {fraud_result['status']}. "
            f"Risk score: {fraud_result['risk_score']}."
        )

        await remember_transaction(memory_content)
        memory_status = "stored"

    except Exception as error:
        hindsight_error = str(error)
        print("Hindsight memory error:", error)

    return {
        "message": "Transaction saved successfully",
        "transaction": transaction,
        "fraud_analysis": fraud_result,
        "hindsight_memory": memory_status,
        "hindsight_error": hindsight_error
    }


@router.get("/transactions")
def get_transactions():

    connection = get_connection()

    try:
        rows = connection.execute(
            "SELECT * FROM transactions ORDER BY id DESC"
        ).fetchall()

        return {
            "total": len(rows),
            "transactions": [dict(row) for row in rows]
        }

    finally:
        connection.close()


@router.get("/memory/recall")
async def search_memory(query: str):

    try:
        memories = await recall_transaction(query)

        return {
            "query": query,
            "total": len(memories),
            "memories": memories
        }

    except Exception as error:
        print("Memory recall error:", error)
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )
