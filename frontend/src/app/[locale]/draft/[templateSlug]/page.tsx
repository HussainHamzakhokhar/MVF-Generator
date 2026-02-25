"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { TemplateDetail } from "@/lib/types";
import Header from "@/components/layout/Header";
import FormWizard from "@/components/forms/FormWizard";

export default function DraftPage() {
  const t = useTranslations("draft");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const params = useParams();
  const templateSlug = params.templateSlug as string;

  const [template, setTemplate] = useState<TemplateDetail | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [docLanguage, setDocLanguage] = useState<"en" | "ur">(
    locale === "ur" ? "ur" : "en"
  );
  const [languageSelected, setLanguageSelected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [documentId, setDocumentId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<TemplateDetail>(`/templates/${templateSlug}`)
      .then(setTemplate)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [templateSlug]);

  const handleSaveDraft = async () => {
    setSaving(true);
    setError("");
    try {
      if (documentId) {
        await apiFetch(`/documents/${documentId}`, {
          method: "PUT",
          body: JSON.stringify({ form_data: formData, language: docLanguage }),
        });
      } else {
        const doc = await apiFetch<{ id: number }>("/documents", {
          method: "POST",
          body: JSON.stringify({
            template_slug: templateSlug,
            language: docLanguage,
            form_data: formData,
          }),
        });
        setDocumentId(doc.id);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    setError("");
    try {
      let docId = documentId;
      if (!docId) {
        const doc = await apiFetch<{ id: number }>("/documents", {
          method: "POST",
          body: JSON.stringify({
            template_slug: templateSlug,
            language: docLanguage,
            form_data: formData,
          }),
        });
        docId = doc.id;
        setDocumentId(docId);
      } else {
        await apiFetch(`/documents/${docId}`, {
          method: "PUT",
          body: JSON.stringify({ form_data: formData, language: docLanguage }),
        });
      }
      router.push(`/preview/${docId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <p className="text-gray-500">{tc("loading")}</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-20">
          <p className="text-red-500">{error || "Template not found"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              {locale === "ur" ? template.name_ur : template.name_en}
            </h1>
            <p className="mt-1 text-sm text-gray-500">{t("title")}</p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Language Selection */}
          {!languageSelected ? (
            <div className="card text-center">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                {t("selectLanguage")}
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                {t("languageNote")}
              </p>
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={() => {
                    setDocLanguage("en");
                    setLanguageSelected(true);
                  }}
                  className={`card cursor-pointer border-2 px-8 py-4 transition-all ${
                    docLanguage === "en"
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="text-lg font-semibold">English</span>
                  <p className="text-sm text-gray-500 mt-1">
                    Document in English
                  </p>
                </button>
                <button
                  onClick={() => {
                    setDocLanguage("ur");
                    setLanguageSelected(true);
                  }}
                  className={`card cursor-pointer border-2 px-8 py-4 font-nastaliq transition-all ${
                    docLanguage === "ur"
                      ? "border-primary-500 bg-primary-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  dir="rtl"
                >
                  <span className="text-lg font-semibold">اردو</span>
                  <p className="text-sm text-gray-500 mt-1">
                    اردو میں دستاویز
                  </p>
                </button>
              </div>
            </div>
          ) : (
            /* Form Wizard */
            <div className="card">
              <FormWizard
                steps={template.field_schema}
                formData={formData}
                onFormDataChange={setFormData}
                onComplete={handleComplete}
                onSaveDraft={handleSaveDraft}
                saving={saving}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
