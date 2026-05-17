"""Nearby hospitals via OpenStreetMap (Nominatim + Overpass, no API key)."""
from __future__ import annotations

import math
from typing import Any

import httpx

from app.config import NOMINATIM_UA

OVERPASS_ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]

NOMINATIM_SEARCH = "https://nominatim.openstreetmap.org/search"


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlon / 2) ** 2
    return 2 * r * math.asin(math.sqrt(min(1.0, a)))


def _headers() -> dict[str, str]:
    return {"User-Agent": NOMINATIM_UA}


def _parse_element(el: dict[str, Any], origin_lat: float, origin_lon: float) -> dict | None:
    tags = el.get("tags") or {}
    name = (
        tags.get("name")
        or tags.get("name:en")
        or tags.get("operator")
        or None
    )
    if not name:
        # Skip unnamed POIs unless clearly medical
        if tags.get("amenity") not in ("hospital", "clinic") and tags.get("healthcare") not in (
            "hospital",
            "clinic",
        ):
            return None
        name = "Medical facility"

    if el.get("type") == "node":
        plat, plon = el.get("lat"), el.get("lon")
    else:
        c = el.get("center") or {}
        plat, plon = c.get("lat"), c.get("lon")
    if plat is None or plon is None:
        return None

    street = tags.get("addr:street") or ""
    city = tags.get("addr:city") or tags.get("addr:town") or ""
    address = (tags.get("addr:full") or f"{street} {city}".strip()).strip()

    dist = _haversine_km(origin_lat, origin_lon, float(plat), float(plon))
    return {
        "name": str(name),
        "lat": float(plat),
        "lon": float(plon),
        "address": address,
        "distance_km": round(dist, 1),
    }


async def reverse_geocode(lat: float, lon: float) -> dict | None:
    url = "https://nominatim.openstreetmap.org/reverse"
    params = {"lat": lat, "lon": lon, "format": "json"}
    async with httpx.AsyncClient(timeout=30.0) as client:
        r = await client.get(url, params=params, headers=_headers())
        r.raise_for_status()
        return r.json()


def _overpass_query(lat: float, lon: float, radius_m: int) -> str:
    return f"""
[out:json][timeout:45];
(
  node["amenity"~"hospital|clinic"](around:{radius_m},{lat},{lon});
  way["amenity"~"hospital|clinic"](around:{radius_m},{lat},{lon});
  relation["amenity"~"hospital|clinic"](around:{radius_m},{lat},{lon});
  node["healthcare"~"hospital|clinic"](around:{radius_m},{lat},{lon});
  way["healthcare"~"hospital|clinic"](around:{radius_m},{lat},{lon});
  node["emergency"="yes"]["amenity"~"hospital|clinic"](around:{radius_m},{lat},{lon});
);
out center 25;
""".strip()


async def _overpass_search(lat: float, lon: float, radius_m: int) -> list[dict]:
    query = _overpass_query(lat, lon, radius_m)
    last_err: Exception | None = None
    async with httpx.AsyncClient(timeout=60.0) as client:
        for base in OVERPASS_ENDPOINTS:
            try:
                r = await client.post(
                    base,
                    data={"data": query},
                    headers={**_headers(), "Content-Type": "application/x-www-form-urlencoded"},
                )
                r.raise_for_status()
                data = r.json()
                seen: set[tuple[float, float, str]] = set()
                out: list[dict] = []
                for el in data.get("elements", []):
                    row = _parse_element(el, lat, lon)
                    if not row:
                        continue
                    key = (round(row["lat"], 5), round(row["lon"], 5), row["name"])
                    if key in seen:
                        continue
                    seen.add(key)
                    out.append(row)
                out.sort(key=lambda x: x["distance_km"])
                return out[:15]
            except Exception as e:  # noqa: BLE001
                last_err = e
                continue
    if last_err:
        raise last_err
    return []


async def _nominatim_fallback(lat: float, lon: float) -> list[dict]:
    """Text search near coordinates when Overpass is slow or empty."""
    params = {
        "q": "hospital",
        "format": "json",
        "limit": 15,
        "viewbox": f"{lon - 0.35},{lat + 0.25},{lon + 0.35},{lat - 0.25}",
        "bounded": 1,
    }
    async with httpx.AsyncClient(timeout=30.0) as client:
        r = await client.get(NOMINATIM_SEARCH, params=params, headers=_headers())
        r.raise_for_status()
        rows = r.json()

    out: list[dict] = []
    for item in rows:
        try:
            plat = float(item["lat"])
            plon = float(item["lon"])
        except (KeyError, TypeError, ValueError):
            continue
        name = item.get("display_name", "Hospital").split(",")[0]
        dist = _haversine_km(lat, lon, plat, plon)
        out.append(
            {
                "name": name,
                "lat": plat,
                "lon": plon,
                "address": item.get("display_name", ""),
                "distance_km": round(dist, 1),
            }
        )
    out.sort(key=lambda x: x["distance_km"])
    return out[:15]


async def nearby_hospitals(lat: float, lon: float, radius_m: int = 25000) -> list[dict]:
    """
    Hospitals / clinics near a coordinate. Tries Overpass first, then Nominatim search.
    """
    try:
        results = await _overpass_search(lat, lon, radius_m)
        if results:
            return results
    except Exception:
        pass

    return await _nominatim_fallback(lat, lon)
