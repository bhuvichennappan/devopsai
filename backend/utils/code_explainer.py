from utils.openai_client import OPENAI_MODEL, create_openai_client

def explain_code(code: str) -> str:
    client = create_openai_client()

    prompt = f"You are a DevOps Expert & I want You to Explain this code in detail with examples & real scenarios:\n\n{code}"

    response = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    return response.choices[0].message.content
