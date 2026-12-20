import os
import time
import aiohttp
from dotenv import load_dotenv

load_dotenv()

GROQ_API_URL = "https://api.groq.com/openai/v1"
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
GROQ_TIMEOUT = float(os.getenv("GROQ_TIMEOUT", "15.0"))


def _get_groq_api_key() -> str:
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key:
        raise RuntimeError("GROQ_API_KEY is missing or empty in .env.")
    return key


async def check_groq_health() -> dict:
    api_key = _get_groq_api_key()
    timeout = aiohttp.ClientTimeout(total=8.0)

    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(
            f"{GROQ_API_URL}/models",
            headers={"Authorization": f"Bearer {api_key}"},
        ) as response:
            if response.status != 200:
                body = await response.text()
                raise RuntimeError(
                    f"Groq API health check failed (HTTP {response.status}): {body}"
                )
            data = await response.json()
            models = [m.get("id") for m in data.get("data", [])]
            if GROQ_MODEL not in models:
                raise RuntimeError(
                    f"Configured GROQ_MODEL '{GROQ_MODEL}' not found in active Groq models."
                )
            return {"status": "connected", "model": GROQ_MODEL}


async def generate_chat_response(
    user_message: str,
    transaction: dict | None,
    fraud_analysis: dict | None,
    memories: list[str],
    db_summary: dict,
) -> str:
    api_key = _get_groq_api_key()
    start = time.perf_counter()

    system_prompt = (
        "You are GhostLedger AI, a financial fraud investigation and digital audit assistant. "
        "Answer the user's question directly and concisely using ONLY the live database context "
        "and Hindsight memory records provided below. Never invent transactions or amounts. "
        "If no matching record exists, state that clearly."
    )

    context_parts = [
        f"Live Database Summary: total_transactions={db_summary.get('total', 0)}, "
        f"suspicious_count={db_summary.get('suspicious', 0)}, "
        f"recent_transactions={db_summary.get('recent', [])}"
    ]

    if transaction:
        context_parts.append(
            f"Matched Transaction: {transaction} | Fraud Analysis: {fraud_analysis}"
        )

    if memories:
        formatted_memories = "\n".join(f"- {m}" for m in memories)
        context_parts.append(f"Hindsight Memories:\n{formatted_memories}")
    else:
        context_parts.append("Hindsight Memories: None found for this query.")

    payload = {
        "model": GROQ_MODEL,
        "temperature": 0.2,
        "max_tokens": 600,
        "messages": [
            {"role": "system", "content": system_prompt},
            {
                "role": "user",
                "content": f"{chr(10).join(context_parts)}\n\nUser Question: {user_message}",
            },
        ],
    }

    timeout = aiohttp.ClientTimeout(total=GROQ_TIMEOUT)
    print(f"[Groq] chat.completions -> model={GROQ_MODEL}")

    try:
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.post(
                f"{GROQ_API_URL}/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            ) as response:
                if response.status != 200:
                    body = await response.text()
                    raise RuntimeError(
                        f"Groq API error (HTTP {response.status}): {body}"
                    )
                data = await response.json()
                choices = data.get("choices") or []
                if not choices or not choices[0].get("message", {}).get("content"):
                    raise RuntimeError("Groq API returned an empty completion.")
                return choices[0]["message"]["content"].strip()
    finally:
        print(f"[Groq] chat.completions finished in {time.perf_counter() - start:.2f}s")
