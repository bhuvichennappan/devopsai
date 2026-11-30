from utils.openai_client import OPENAI_MODEL, create_openai_client

def handle_interview(question: str) -> str:
    client = create_openai_client()

    prompt = f"You are a DevOps technical interview bot. You are also a DevOps expert with DevOps Interview Knowldege Answer this question clearly & in very detail with examples well elaborated:\n\n{question}"

    response = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )

    return response.choices[0].message.content
