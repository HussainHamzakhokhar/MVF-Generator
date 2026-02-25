"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormStep } from "@/lib/types";
import DynamicField from "./DynamicField";

interface FormWizardProps {
  steps: FormStep[];
  formData: Record<string, any>;
  onFormDataChange: (data: Record<string, any>) => void;
  onComplete: () => void;
  onSaveDraft: () => void;
  saving?: boolean;
}

export default function FormWizard({
  steps,
  formData,
  onFormDataChange,
  onComplete,
  onSaveDraft,
  saving = false,
}: FormWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const locale = useLocale();
  const t = useTranslations("draft");
  const tc = useTranslations("common");
  const tf = useTranslations("form");

  const step = steps[currentStep];

  const handleFieldChange = (key: string, value: any) => {
    onFormDataChange({ ...formData, [key]: value });
    // Clear error when field is edited
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};

    for (const field of step.fields) {
      if (field.required) {
        const val = formData[field.key];
        if (!val || (typeof val === "string" && val.trim() === "")) {
          newErrors[field.key] = tf("required");
        }
      }

      if (field.type === "cnic" && formData[field.key]) {
        const cnicPattern = /^\d{5}-\d{7}-\d{1}$/;
        if (!cnicPattern.test(formData[field.key])) {
          newErrors[field.key] = tf("invalidCnic");
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;

    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  return (
    <div className="space-y-8">
      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2">
        {steps.map((s, index) => (
          <div key={s.step} className="flex items-center">
            <button
              type="button"
              onClick={() => {
                if (index < currentStep) setCurrentStep(index);
              }}
              className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                index === currentStep
                  ? "bg-primary-600 text-white"
                  : index < currentStep
                  ? "bg-primary-100 text-primary-700 cursor-pointer hover:bg-primary-200"
                  : "bg-gray-100 text-gray-400"
              }`}
            >
              {index < currentStep ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                s.step
              )}
            </button>
            {index < steps.length - 1 && (
              <div
                className={`mx-1 h-0.5 w-8 sm:w-12 ${
                  index < currentStep ? "bg-primary-400" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step title */}
      <div className="text-center">
        <p className="text-sm text-gray-500">
          {t("stepOf", {
            current: currentStep + 1,
            total: steps.length,
          })}
        </p>
        <h2 className="mt-1 text-xl font-semibold text-gray-900">
          {locale === "ur" ? step.title_ur : step.title_en}
        </h2>
      </div>

      {/* Fields */}
      <div className="space-y-6">
        {step.fields.map((field) => (
          <DynamicField
            key={field.key}
            field={field}
            value={formData[field.key]}
            urduValue={field.bilingual ? formData[`${field.key}_urdu`] : undefined}
            onChange={handleFieldChange}
            error={errors[field.key]}
          />
        ))}
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between border-t border-gray-200 pt-6">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentStep === 0}
          className="btn-secondary"
        >
          {tc("previous")}
        </button>

        <button
          type="button"
          onClick={onSaveDraft}
          disabled={saving}
          className="btn-secondary"
        >
          {saving ? tc("loading") : t("saveDraft")}
        </button>

        <button type="button" onClick={handleNext} className="btn-primary">
          {currentStep === steps.length - 1
            ? t("previewDraft")
            : tc("next")}
          <svg className="h-4 w-4 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
