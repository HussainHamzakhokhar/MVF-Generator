"use client";

import { useLocale, useTranslations } from "next-intl";
import { FieldDefinition } from "@/lib/types";
import VoiceInputButton from "./VoiceInputButton";

interface DynamicFieldProps {
  field: FieldDefinition;
  value: any;
  urduValue?: string;
  onChange: (key: string, value: any) => void;
  error?: string;
}

export default function DynamicField({
  field,
  value,
  urduValue,
  onChange,
  error,
}: DynamicFieldProps) {
  const locale = useLocale();
  const t = useTranslations("form");

  const label = locale === "ur" ? field.label_ur : field.label_en;
  const placeholder =
    locale === "ur"
      ? field.placeholder_ur || ""
      : field.placeholder_en || "";

  const renderInput = (
    fieldKey: string,
    fieldValue: any,
    isUrdu: boolean = false,
    placeholderOverride?: string
  ) => {
    const inputClassName = isUrdu
      ? "input-field font-nastaliq text-right"
      : "input-field";
    const inputDir = isUrdu ? "rtl" : "ltr";
    const ph = placeholderOverride || placeholder;

    switch (field.type) {
      case "textarea":
        return (
          <div className="relative">
            <textarea
              className={`${inputClassName} min-h-[100px]`}
              dir={inputDir}
              value={fieldValue || ""}
              onChange={(e) => onChange(fieldKey, e.target.value)}
              placeholder={ph}
              required={field.required}
              rows={4}
            />
            {field.voice_enabled && (
              <VoiceInputButton
                onTranscript={(text) => onChange(fieldKey, text)}
                language={isUrdu ? "ur-PK" : "en-US"}
                className="absolute top-2 end-2"
              />
            )}
          </div>
        );

      case "select":
        return (
          <select
            className={inputClassName}
            dir={inputDir}
            value={fieldValue || ""}
            onChange={(e) => onChange(fieldKey, e.target.value)}
            required={field.required}
          >
            <option value="">
              {locale === "ur" ? "-- منتخب کریں --" : "-- Select --"}
            </option>
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {locale === "ur" ? opt.label_ur : opt.label_en}
              </option>
            ))}
          </select>
        );

      case "date":
        return (
          <input
            type="date"
            className={inputClassName}
            value={fieldValue || ""}
            onChange={(e) => onChange(fieldKey, e.target.value)}
            required={field.required}
          />
        );

      case "number":
        return (
          <input
            type="number"
            className={inputClassName}
            value={fieldValue || ""}
            onChange={(e) => onChange(fieldKey, e.target.value)}
            required={field.required}
            min={field.min}
            max={field.max}
            placeholder={ph}
          />
        );

      case "currency":
        return (
          <div className="relative">
            <span className="absolute inset-y-0 start-0 flex items-center ps-3 text-gray-500 text-sm">
              PKR
            </span>
            <input
              type="number"
              className={`${inputClassName} ps-14`}
              value={fieldValue || ""}
              onChange={(e) => onChange(fieldKey, e.target.value)}
              required={field.required}
              min={field.min || 0}
              placeholder={ph}
            />
          </div>
        );

      case "cnic":
        return (
          <input
            type="text"
            className={inputClassName}
            value={fieldValue || ""}
            onChange={(e) => {
              let val = e.target.value.replace(/[^0-9-]/g, "");
              // Auto-format CNIC: XXXXX-XXXXXXX-X
              if (val.length === 5 && !val.includes("-")) {
                val = val + "-";
              } else if (val.length === 13 && val.split("-").length === 2) {
                val = val + "-";
              }
              if (val.length <= 15) {
                onChange(fieldKey, val);
              }
            }}
            required={field.required}
            placeholder="XXXXX-XXXXXXX-X"
            maxLength={15}
            pattern="\d{5}-\d{7}-\d{1}"
          />
        );

      default: // text
        return (
          <div className="relative">
            <input
              type="text"
              className={inputClassName}
              dir={inputDir}
              value={fieldValue || ""}
              onChange={(e) => onChange(fieldKey, e.target.value)}
              placeholder={ph}
              required={field.required}
            />
            {field.voice_enabled && (
              <VoiceInputButton
                onTranscript={(text) => onChange(fieldKey, text)}
                language={isUrdu ? "ur-PK" : "en-US"}
                className="absolute top-1/2 -translate-y-1/2 end-2"
              />
            )}
          </div>
        );
    }
  };

  return (
    <div className="space-y-2">
      <label className="label">
        {label}
        {field.required && <span className="text-red-500 ms-1">*</span>}
      </label>

      {field.bilingual ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <span className="text-xs text-gray-500 mb-1 block">
              {t("englishField")}
            </span>
            {renderInput(field.key, value, false, field.placeholder_en)}
          </div>
          <div>
            <span className="text-xs text-gray-500 mb-1 block font-nastaliq" dir="rtl">
              {t("urduField")}
            </span>
            {renderInput(
              `${field.key}_urdu`,
              urduValue,
              true,
              field.placeholder_ur
            )}
          </div>
        </div>
      ) : (
        renderInput(field.key, value)
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
