from fastapi import APIRouter, Depends, HTTPException, Query

from app.deps import get_current_user
from app.models.db_models import User
from app.services.hospital_service import nearby_hospitals, reverse_geocode

router = APIRouter(prefix="/api/hospitals", tags=["hospitals"])


@router.get("/nearby")
async def hospitals_nearby(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    user: User = Depends(get_current_user),
):
    try:
        loc = await reverse_geocode(lat, lon)
        places = await nearby_hospitals(lat, lon)
        return {
            "location_label": loc.get("display_name", "") if loc else "",
            "hospitals": places,
            "count": len(places),
        }
    except Exception as e:  # noqa: BLE001
        raise HTTPException(
            status_code=502,
            detail=f"Could not load hospitals from map services: {e}",
        ) from e
