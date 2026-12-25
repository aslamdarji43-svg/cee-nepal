import type { Metadata } from "next";
import { OfflineVaultClient } from "@/components/pwa/OfflineVaultClient";

export const metadata: Metadata = {
  title: "Offline Study Vault",
  description:
    "Read downloaded MEC Smart Notes chapters offline and queue your study progress for automatic sync.",
};

export default function OfflinePage() {
  return <OfflineVaultClient />;
}
