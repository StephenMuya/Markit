"""
User profile router.

Provides self-service profile management for authenticated users:

  GET   /api/users/me   → return the current user's full profile
  PATCH /api/users/me   → update mutable profile fields (full_name for now)
"""

import logging

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.user import ProfileResponse, UpdateProfileRequest

logger = logging.getLogger(__name__)

router = APIRouter(tags=["users"])


@router.get(
    "/me",
    response_model=ProfileResponse,
    summary="Get the current user's profile",
)
async def get_profile(current_user: User = Depends(get_current_user)):
    """
    Returns the full profile of the authenticated user, including last_login_at.

    Use GET /api/auth/me for the lightweight session-check variant; this
    endpoint is intended for the profile / account settings page.
    """
    return ProfileResponse.model_validate(current_user)


@router.patch(
    "/me",
    response_model=ProfileResponse,
    summary="Update mutable profile fields",
)
async def update_profile(
    body: UpdateProfileRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Update the current user's mutable profile fields.

    Currently supports: full_name.
    Only fields present in the request body are changed (partial update).
    """
    if body.full_name is not None:
        current_user.full_name = body.full_name

    await db.commit()
    await db.refresh(current_user)

    logger.info("User %s updated their profile", current_user.email)
    return ProfileResponse.model_validate(current_user)
