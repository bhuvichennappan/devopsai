from utils.openai_client import OPENAI_MODEL, create_openai_client

def review_devops(content: str) -> str:
    client = create_openai_client()

    prompt = f"You are a DevOps expert. I am stuck with this error, I need your expertise to troubleshoot & resolve this error. Explain in very detail:\n\n{content}"

    response = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    return response.choices[0].message.content
