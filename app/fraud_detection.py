
def detect_fraud(amount, payment_method):

    risk_score = 0

    if amount >= 100000:
        risk_score += 50

    elif amount >= 50000:
        risk_score += 25

    if payment_method.lower() not in ["upi", "card", "netbanking"]:
        risk_score += 25

    if risk_score >= 50:
        status = "Suspicious"
    else:
        status = "Normal"

    return {
        "risk_score": risk_score,
        "status": status
    }
