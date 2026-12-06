
from fastapi import APIRouter, HTTPException
from app.services.r2_service import r2_client
from app.core.config import settings

router = APIRouter(
    prefix="/api/test/storage",
    tags=["Tests - Cloudflare R2"]
)


@router.get("/check")
def test_storage_connection():
    try:
        response = r2_client.head_bucket(
            Bucket=settings.R2_BUCKET_NAME
        )

        return {
            "status": "success",
            "message": "Cloudflare R2 connection successful",
            "bucket": settings.R2_BUCKET_NAME
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        ) from error
