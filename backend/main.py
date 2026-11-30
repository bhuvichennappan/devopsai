import logging
from collections.abc import Callable

from dotenv import load_dotenv
from fastapi import FastAPI, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import APITimeoutError, NotFoundError, OpenAIError

from utils.interview import handle_interview
from utils.code_explainer import explain_code
from utils.devops_assistant import review_devops
from utils.openai_client import AIConfigurationError, OPENAI_MODEL

load_dotenv()

app = FastAPI()
logger = logging.getLogger(__name__)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _run_ai(handler: Callable[[str], str], content: str) -> dict[str, str]:
    try:
        return {"response": handler(content)}
    except AIConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except APITimeoutError as exc:
        logger.error("AI provider request timed out")
        raise HTTPException(
            status_code=504,
            detail="The AI provider timed out. Please try again.",
        ) from exc
    except NotFoundError as exc:
        logger.error("AI provider could not find model '%s'", OPENAI_MODEL)
        raise HTTPException(
            status_code=502,
            detail=(
                "The configured AI model was not found or is unavailable for this API key. "
                "Set OPENAI_MODEL to a model enabled for your OpenAI project."
            ),
        ) from exc
    except OpenAIError as exc:
        logger.error("AI provider request failed (%s)", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="The AI provider request failed. Check the backend configuration and try again.",
        ) from exc


@app.post("/interview")
def interview_bot(question: str = Form(...)):
    return _run_ai(handle_interview, question)

@app.post("/explain-code")
def code_explainer(code: str = Form(...)):
    return _run_ai(explain_code, code)

@app.post("/devops-assistant")
def devops_helper(content: str = Form(...)):
    return _run_ai(review_devops, content)
