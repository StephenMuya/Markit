"""
Pydantic schemas for user profile operations.
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class UpdateProfileRequest(BaseModel):
    """Fields the user may update on their own profile."""

    full_name: str | None = Field(default=None, min_length=1, max_length=255)


class ProfileResponse(BaseModel):
    """Full public profile returned after a profile fetch or update."""

    id: UUID
    full_name: str
    email: str
    email_verified: bool
    created_at: datetime
    last_login_at: datetime | None

    model_config = {"from_attributes": True}
