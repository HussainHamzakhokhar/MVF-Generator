"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/routing";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (newLocale: "en" | "ur") => {
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <div className="flex items-center gap-1 rounded-lg border border-gray-200 p-0.5">
      <button
        onClick={() => switchLocale("en")}
        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
          locale === "en"
            ? "bg-primary-600 text-white"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        EN
      </button>
      <button
        onClick={() => switchLocale("ur")}
        className={`rounded-md px-3 py-1.5 text-xs font-nastaliq transition-colors ${
          locale === "ur"
            ? "bg-primary-600 text-white"
            : "text-gray-600 hover:text-gray-900"
        }`}
      >
        اردو
      </button>
    </div>
  );
}
