"""Unified grounded Flowbase support endpoint."""

import logging

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.answer import AnswerRequest, AnswerResponse
from app.services.support.workflow import answer_question

logger = logging.getLogger(__name__)

router = APIRouter(tags=["AI support"])


@router.post(
    "/answer",
    response_model=AnswerResponse,
    summary="Answer a Flowbase product support question",
    description=(
        "Retrieves Flowbase documentation, answers only above the configured "
        "relevance threshold, retains bounded conversation history, and opens "
        "a ticket when the escalation rules require human review."
    ),
)
def create_answer(
    payload: AnswerRequest,
    db: Session = Depends(get_db),
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key", max_length=128),
) -> AnswerResponse:
    """Run the LangGraph workflow and return grounded text and retrieved citations."""
    if idempotency_key is not None:
        idempotency_key = idempotency_key.strip()
        if not idempotency_key:
            raise HTTPException(status_code=422, detail="Idempotency-Key cannot be empty")
    try:
        result = answer_question(
            db,
            question=payload.question,
            customer_id=payload.customer_id,
            conversation_id=payload.conversation_id,
            request_key=idempotency_key,
        )
        return AnswerResponse.model_validate(result)
    except LookupError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from None
    except PermissionError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail=str(exc)) from None
    except (ValueError, FileExistsError) as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from None
    except Exception as exc:
        logger.error("support_request_failed", extra={"error_type": type(exc).__name__})
        raise
