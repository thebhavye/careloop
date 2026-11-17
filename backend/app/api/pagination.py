"""Shared pagination query parameters."""

from typing import Annotated

from fastapi import Query

SkipParam = Annotated[
    int,
    Query(ge=0, description="Number of rows to skip before returning results."),
]
LimitParam = Annotated[
    int,
    Query(ge=1, le=100, description="Maximum number of rows to return (1-100)."),
]
