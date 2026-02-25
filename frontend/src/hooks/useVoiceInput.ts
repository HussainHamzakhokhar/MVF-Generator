"use client";

import { useState, useCallback, useRef } from "react";
import { createVoiceInput, isSpeechRecognitionSupported } from "@/lib/voiceInput";

export function useVoiceInput(language: "ur-PK" | "en-US" = "en-US") {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<ReturnType<typeof createVoiceInput>>(null);

  const isSupported = isSpeechRecognitionSupported();

  const startListening = useCallback(
    (onResult?: (text: string) => void) => {
      setError(null);
      setTranscript("");

      const recognition = createVoiceInput({
        language,
        onResult: (text) => {
          setTranscript(text);
          onResult?.(text);
        },
        onError: (err) => {
          setError(err);
          setIsListening(false);
        },
        onStart: () => setIsListening(true),
        onEnd: () => setIsListening(false),
      });

      if (!recognition) {
        setError("Voice input not supported in this browser");
        return;
      }

      recognitionRef.current = recognition;
      recognition.start();
    },
    [language]
  );

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  return {
    isListening,
    transcript,
    error,
    isSupported,
    startListening,
    stopListening,
  };
}
