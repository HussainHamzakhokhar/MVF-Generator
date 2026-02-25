"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { useAuth } from "@/hooks/useAuth";
import LanguageSwitcher from "./LanguageSwitcher";

export default function Header() {
  const t = useTranslations("common");
  const locale = useLocale();
  const { user, logout, isLoggedIn } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600 text-white font-bold text-lg">
            SP
          </div>
          <span className="text-lg font-bold text-gray-900">
            {t("appName")}
          </span>
        </Link>

        <nav className="flex items-center gap-4">
          <LanguageSwitcher />

          {isLoggedIn ? (
            <>
              <Link
                href="/templates"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                {locale === "ur" ? "ٹیمپلیٹس" : "Templates"}
              </Link>
              <Link
                href="/my-documents"
                className="text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                {t("myDocuments")}
              </Link>
              <span className="text-sm text-gray-500">
                {user?.full_name}
              </span>
              <button
                onClick={logout}
                className="text-sm font-medium text-red-600 hover:text-red-700"
              >
                {t("logout")}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-secondary text-sm py-2 px-4">
                {t("login")}
              </Link>
              <Link
                href="/register"
                className="btn-primary text-sm py-2 px-4"
              >
                {t("register")}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
