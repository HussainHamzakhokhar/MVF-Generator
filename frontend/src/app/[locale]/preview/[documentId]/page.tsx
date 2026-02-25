"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useParams } from "next/navigation";
import { apiFetch, apiFetchBlob } from "@/lib/api";
import Header from "@/components/layout/Header";

interface PreviewData {
  html: string;
}

export default function PreviewPage() {
  const t = useTranslations("preview");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const params = useParams();
  const documentId = params.documentId as string;

  const [previewHtml, setPreviewHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [error, setError] = useState("");
  const [finalized, setFinalized] = useState(false);

  useEffect(() => {
    const loadPreview = async () => {
      try {
        const data = await apiFetch<PreviewData>(
          `/documents/${documentId}/preview`,
          { method: "POST" }
        );
        setPreviewHtml(data.html);

        const doc = await apiFetch<{ status: string }>(
          `/documents/${documentId}`
        );
        setFinalized(doc.status === "finalized");
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadPreview();
  }, [documentId]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = await apiFetchBlob(`/documents/${documentId}/pdf`, {
        method: "POST",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `document_${documentId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  };

  const handleFinalize = async () => {
    setFinalizing(true);
    try {
      await apiFetch(`/documents/${documentId}/finalize`, { method: "POST" });
      setFinalized(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setFinalizing(false);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="py-8">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
            <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Action buttons */}
          <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
            {!finalized && (
              <button
                onClick={() => router.back()}
                className="btn-secondary"
              >
                {t("editDraft")}
              </button>
            )}

            <button
              onClick={handleDownload}
              disabled={downloading}
              className="btn-primary"
            >
              {downloading ? tc("loading") : t("downloadPdf")}
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>

            {!finalized && (
              <button
                onClick={handleFinalize}
                disabled={finalizing}
                className="btn-primary bg-green-600 hover:bg-green-700"
              >
                {finalizing ? tc("loading") : tc("finalize")}
              </button>
            )}

            {finalized && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-800">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {t("documentReady")}
              </span>
            )}
          </div>

          {!finalized && (
            <p className="mb-6 text-center text-xs text-gray-500">
              {t("finalizeNote")}
            </p>
          )}

          {/* Preview iframe */}
          <div className="card overflow-hidden p-0">
            <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-500">
              {locale === "ur" ? "پیش نظارہ" : "Document Preview"}
            </div>
            <div className="bg-white p-0">
              <iframe
                srcDoc={previewHtml}
                className="h-[800px] w-full border-0"
                title="Document Preview"
                sandbox="allow-same-origin"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
