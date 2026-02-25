import { useTranslations } from "next-intl";

export default function Footer() {
  const t = useTranslations("common");

  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white font-bold text-sm">
              SP
            </div>
            <span className="text-sm font-semibold text-gray-900">
              {t("appName")}
            </span>
          </div>
          <p className="text-sm text-gray-500">
            {t("tagline")}
          </p>
        </div>
      </div>
    </footer>
  );
}
