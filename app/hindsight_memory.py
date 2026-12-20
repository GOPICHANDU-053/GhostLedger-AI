import asyncio
import os
import re
import time
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

HINDSIGHT_TIMEOUT = float(os.getenv("HINDSIGHT_TIMEOUT", "10.0"))
HINDSIGHT_RECALL_LIMIT = int(os.getenv("HINDSIGHT_RECALL_LIMIT", "5"))

client = Hindsight(
    base_url=os.getenv("HINDSIGHT_API_URL"),
    api_key=os.getenv("HINDSIGHT_API_KEY"),
    timeout=HINDSIGHT_TIMEOUT,
    max_attempts=1,
)

BANK_ID = os.getenv("HINDSIGHT_BANK_ID")


async def check_hindsight_health() -> dict:
    if not BANK_ID or not os.getenv("HINDSIGHT_API_URL") or not os.getenv("HINDSIGHT_API_KEY"):
        raise RuntimeError("Hindsight environment variables are missing in .env.")

    await asyncio.wait_for(
        client.arecall(
            bank_id=BANK_ID,
            query="GhostLedger health check",
            max_tokens=128,
        ),
        timeout=HINDSIGHT_TIMEOUT,
    )
    return {"status": "connected", "bank_id": BANK_ID}


async def remember_transaction(content: str):
    start = time.perf_counter()
    print(f"[Hindsight] aretain -> bank_id={BANK_ID}")
    try:
        return await asyncio.wait_for(
            client.aretain(
                bank_id=BANK_ID,
                content=content,
                context="GhostLedger financial transaction analysis",
            ),
            timeout=HINDSIGHT_TIMEOUT,
        )
    finally:
        print(f"[Hindsight] aretain finished in {time.perf_counter() - start:.2f}s")


async def recall_transaction(query: str):
    start = time.perf_counter()
    print(f"[Hindsight] arecall -> bank_id={BANK_ID}, query={query!r}")
    try:
        result = await asyncio.wait_for(
            client.arecall(
                bank_id=BANK_ID,
                query=query,
                max_tokens=2048,
            ),
            timeout=HINDSIGHT_TIMEOUT,
        )
    finally:
        print(f"[Hindsight] arecall finished in {time.perf_counter() - start:.2f}s")

    transaction_ids = re.findall(
        r"\bTXN[A-Z0-9_-]+\b",
        query,
        re.IGNORECASE,
    )

    if transaction_ids:
        target_id = transaction_ids[0].upper()
        memories = [
            memory.text
            for memory in result.results
            if target_id in memory.text.upper()
        ]
    else:
        memories = [memory.text for memory in result.results]

    return list(dict.fromkeys(memories))[:HINDSIGHT_RECALL_LIMIT]
