
import boto3

from app.core.config import settings


# Create Cloudflare R2 S3 client
r2_client = boto3.client(
    service_name="s3",
    endpoint_url=settings.R2_ENDPOINT_URL,
    aws_access_key_id=settings.R2_ACCESS_KEY_ID,
    aws_secret_access_key=settings.R2_SECRET_ACCESS_KEY,
    region_name=settings.R2_REGION,
)


<<<<<<< HEAD
=======
def upload_audio(
    file_path: str,
    storage_key: str,
    content_type: str = "audio/mpeg"
):
    """
    Upload an audio file to Cloudflare R2.
    """

    r2_client.upload_file(
        Filename=file_path,
        Bucket=settings.R2_BUCKET_NAME,
        Key=storage_key,
        ExtraArgs={
            "ContentType": content_type
        }
    )

    return storage_key

>>>>>>> f9ad14b0f656e81d3d82777501845d97a3e6f1cc


"""
Generate a temporary URL to access an audio file.
"""
def generate_download_url(storage_key, expiration=7200):
    return r2_client.generate_presigned_url(
        "get_object",
        Params={
            "Bucket": settings.R2_BUCKET_NAME,
            "Key": storage_key
        },
        ExpiresIn=expiration
    )


def upload_audio_fileobj(file_obj, storage_key, content_type):
    r2_client.upload_fileobj(
        file_obj,
        settings.R2_BUCKET_NAME,
        storage_key,
        ExtraArgs={"ContentType": content_type}
    )