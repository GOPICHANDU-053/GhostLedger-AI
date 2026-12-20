from pydantic import BaseModel

class Transaction(BaseModel):
    transaction_id: str
    amount: float
    currency: str = "INR"
    merchant: str
    payment_method: str
