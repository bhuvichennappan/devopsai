import os

from openai import OpenAI

OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")


class AIConfigurationError(Exception):
    pass


def create_openai_client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise AIConfigurationError("OPENAI_API_KEY is not configured on the backend.")

    return OpenAI(api_key=api_key, timeout=45.0, max_retries=0)
