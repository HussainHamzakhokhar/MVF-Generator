"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/Header";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    full_name: "",
    full_name_urdu: "",
    cnic: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(formData);
      router.push("/login");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="card">
            <h1 className="text-2xl font-bold text-gray-900 text-center mb-8">
              {t("registerTitle")}
            </h1>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">{t("fullName")} *</label>
                <input
                  type="text"
                  name="full_name"
                  className="input-field"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="label">
                  {t("fullNameUrdu")} {t("optional")}
                </label>
                <input
                  type="text"
                  name="full_name_urdu"
                  className="input-field-urdu"
                  value={formData.full_name_urdu}
                  onChange={handleChange}
                  dir="rtl"
                />
              </div>
              <div>
                <label className="label">{t("email")} *</label>
                <input
                  type="email"
                  name="email"
                  className="input-field"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label className="label">{t("password")} *</label>
                <input
                  type="password"
                  name="password"
                  className="input-field"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
              </div>
              <div>
                <label className="label">
                  {t("cnic")} {t("optional")}
                </label>
                <input
                  type="text"
                  name="cnic"
                  className="input-field"
                  value={formData.cnic}
                  onChange={handleChange}
                  placeholder="XXXXX-XXXXXXX-X"
                />
              </div>
              <div>
                <label className="label">
                  {t("phone")} {t("optional")}
                </label>
                <input
                  type="tel"
                  name="phone"
                  className="input-field"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="03XX-XXXXXXX"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? tc("loading") : t("registerButton")}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              {t("hasAccount")}{" "}
              <a href={`/${locale}/login`} className="font-medium text-primary-600 hover:text-primary-700">
                {tc("login")}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
