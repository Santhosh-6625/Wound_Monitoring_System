import io

from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from gtts import gTTS

router = APIRouter(prefix="/api/tts", tags=["tts"])


@router.get("")
def text_to_speech(
    text: str = Query(..., max_length=5000),
    lang: str = Query("en", pattern="^(en|kn)$"),
):
    """
    Optional server-side TTS (gTTS). Browser SpeechSynthesis is preferred for English.
    Kannada may work better here depending on the client.
    """
    if not text.strip():
        raise HTTPException(400, detail="Empty text")
    try:
        tld = "com"
        slow = False
        mp3 = io.BytesIO()
        gTTS(text=text, lang=lang, slow=slow, tld=tld).write_to_fp(mp3)
        mp3.seek(0)
        return StreamingResponse(mp3, media_type="audio/mpeg")
    except Exception as e:  # noqa: BLE001
        raise HTTPException(500, detail=str(e)) from e
