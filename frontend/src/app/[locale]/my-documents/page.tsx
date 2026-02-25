"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { apiFetch } from "@/lib/api";
import { DocumentItem } from "@/lib/types";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function MyDocumentsPage() {
  const t = useTranslations("myDocuments");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<DocumentItem[]>("/documents")
      .then(setDocuments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm(locale === "ur" ? "کیا آپ واقعی حذف کرنا چاہتے ہیں؟" : "Are you sure you want to delete this draft?")) return;
    try {
      await apiFetch(`/documents/${id}`, { method: "DELETE" });
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t("title")}</h1>
              <p className="mt-1 text-sm text-gray-500">{t("subtitle")}</p>
            </div>
            <Link href="/templates" className="btn-primary">
              {locale === "ur" ? "نئی دستاویز" : "New Document"}
            </Link>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-center text-gray-500 py-12">{tc("loading")}</p>
          ) : documents.length === 0 ? (
            <div className="text-center py-16">
              <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="mt-4 text-gray-500">{t("noDrafts")}</p>
              <Link href="/templates" className="btn-primary mt-6 inline-flex">
                {locale === "ur" ? "شروع کریں" : "Get Started"}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {documents.map((doc) => (
                <div key={doc.id} className="card flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">
                        {doc.title}
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          doc.status === "finalized"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {doc.status === "finalized" ? t("finalized") : t("draft")}
                      </span>
                      <span className="text-xs text-gray-400 uppercase">
                        {doc.language}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      {t("createdOn", {
                        date: new Date(doc.created_at).toLocaleDateString(
                          locale === "ur" ? "ur-PK" : "en-US"
                        ),
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {doc.status === "draft" ? (
                      <>
                        <Link
                          href={`/preview/${doc.id}`}
                          className="btn-secondary text-sm py-2 px-3"
                        >
                          {t("continueDrafting")}
                        </Link>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-2 text-gray-400 hover:text-red-500"
                        >
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </>
                    ) : (
                      <Link
                        href={`/preview/${doc.id}`}
                        className="btn-primary text-sm py-2 px-3"
                      >
                        {t("viewDocument")}
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
