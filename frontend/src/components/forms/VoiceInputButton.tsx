"use client";

import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useLocale } from "next-intl";

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  language?: "ur-PK" | "en-US";
  className?: string;
}

export default function VoiceInputButton({
  onTranscript,
  language,
  className = "",
}: VoiceInputButtonProps) {
  const locale = useLocale();
  const voiceLang = language || (locale === "ur" ? "ur-PK" : "en-US");
  const { isListening, isSupported, startListening, stopListening } =
    useVoiceInput(voiceLang);

  if (!isSupported) return null;

  const handleClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening(onTranscript);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center rounded-full p-2 transition-all ${
        isListening
          ? "bg-red-100 text-red-600 animate-pulse ring-2 ring-red-300"
          : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
      } ${className}`}
      title={isListening ? "Stop listening" : "Tap to speak"}
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
        />
      </svg>
    </button>
  );
}
