import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Heading } from "../../components/Heading";
import { Text } from "../../components/Text";
import { useUserStore } from "../../stores/user-store";
import { SteamClient } from "../../api/steam-client";

export function ApiKeySetup() {
  const { t } = useTranslation();
  const proxyUrl = useUserStore((s) => s.proxyUrl);
  const [apiKey, setApiKey] = useState("");
  const [steamId, setSteamId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const client = new SteamClient({ apiKey, steamId, proxyUrl });
      const result = await client.validateKey();
      if (result.valid) {
        useUserStore.getState().setCredentials(apiKey, steamId);
      } else {
        setError(t("auth.invalidKey"));
      }
    } catch {
      setError(t("auth.invalidKey"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-nothing-bg">
      <form onSubmit={handleSubmit} className="w-full max-w-md p-8 border border-nothing-border-default bg-nothing-surface">
        <Heading level="h2" className="mb-2">{t("auth.title")}</Heading>
        <Text muted className="mb-8">{t("auth.getKeyHint")}</Text>
        <Input label={t("auth.apiKeyLabel")} placeholder={t("auth.apiKeyPlaceholder")} value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="mb-4" required />
        <Input label={t("auth.steamIdLabel")} placeholder={t("auth.steamIdPlaceholder")} value={steamId} onChange={(e) => setSteamId(e.target.value)} className="mb-6" required />
        {error && <Text className="text-nothing-accent mb-4">{error}</Text>}
        <Button type="submit" disabled={loading || !apiKey || !steamId}>
          {loading ? t("auth.validating") : t("auth.connect")}
        </Button>
      </form>
    </div>
  );
}
