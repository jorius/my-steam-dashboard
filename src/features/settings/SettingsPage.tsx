import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Heading } from "../../components/Heading";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Label } from "../../components/Label";
import { Divider } from "../../components/Divider";
import { Toast } from "../../components/Toast";
import { useUserStore } from "../../stores/user-store";
import { exportToFile, importFromFile } from "../../hooks/use-data-export";

export function SettingsPage() {
  const { t } = useTranslation();
  const { steamApiKey, steamId, proxyUrl, setProxyUrl, clearAll } = useUserStore();
  const [showKey, setShowKey] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant: "info" | "error" } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importFromFile(file);
      setToast({ message: t("settings.importSuccess"), variant: "info" });
    } catch {
      setToast({ message: t("settings.importError"), variant: "error" });
    }
    e.target.value = "";
  };

  const handleClear = () => {
    if (window.confirm(t("settings.clearConfirm"))) {
      clearAll();
    }
  };

  return (
    <div className="py-8 max-w-lg">
      <Heading level="h2" className="mb-6">{t("settings.title")}</Heading>
      <div className="mb-5">
        <Label className="mb-1 block">{t("settings.apiKey")}</Label>
        <div className="flex gap-2">
          <input type={showKey ? "text" : "password"} value={steamApiKey} readOnly className="flex-1 bg-nothing-surface border border-nothing-border-default text-nothing-text-primary px-3 py-2 font-mono text-xs outline-none" />
          <Button variant="ghost" onClick={() => setShowKey(!showKey)} className="!px-3 !py-2 !text-[11px]">{showKey ? t("settings.hide") : t("settings.show")}</Button>
        </div>
      </div>
      <Input label={t("settings.steamId")} value={steamId} readOnly className="mb-5" />
      <Input label={t("settings.proxyUrl")} value={proxyUrl} onChange={(e) => setProxyUrl(e.target.value)} className="mb-6" />
      <Divider className="mb-6" />
      <Label className="mb-3 block">{t("settings.data")}</Label>
      <div className="flex gap-3">
        <Button onClick={exportToFile}>{t("settings.exportData")}</Button>
        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>{t("settings.importData")}</Button>
        <Button variant="danger" onClick={handleClear}>{t("settings.clearAll")}</Button>
        <input ref={fileInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
      </div>
      {toast && <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />}
    </div>
  );
}
