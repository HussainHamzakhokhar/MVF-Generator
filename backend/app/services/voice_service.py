async def transcribe_audio(audio_bytes: bytes, language_code: str = "ur-PK") -> str:
    """Transcribe audio using Google Cloud Speech-to-Text (optional fallback)."""
    try:
        from google.cloud import speech_v1

        client = speech_v1.SpeechClient()
        audio = speech_v1.RecognitionAudio(content=audio_bytes)
        config = speech_v1.RecognitionConfig(
            encoding=speech_v1.RecognitionConfig.AudioEncoding.WEBM_OPUS,
            sample_rate_hertz=48000,
            language_code=language_code,
            enable_automatic_punctuation=True,
        )
        response = client.recognize(config=config, audio=audio)
        if response.results:
            return response.results[0].alternatives[0].transcript
        return ""
    except ImportError:
        raise RuntimeError("Google Cloud Speech library not installed")
    except Exception as e:
        raise RuntimeError(f"Speech-to-text failed: {str(e)}")
