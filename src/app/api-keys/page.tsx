"use client";

import { ApiKeyList } from "@/app/presentation/pages/api-keys/ApiKeyList";
import { ApiKeyModal } from "@/app/presentation/pages/api-keys/ApiKeyModal";
import { PageSkeleton } from "@/app/presentation/pages/shared/PageSkeleton";
import { useApiKeysPage } from "@/app/presentation/hooks/api-keys/useApiKeysPage";

export default function ApiKeysPage() {
  const { apiKeys, initialized, modalOpen, token, openModal, closeModal, handleCreate, handleRevoke } =
    useApiKeysPage();

  if (!initialized) return <PageSkeleton />;

  return (
    <>
      <ApiKeyList apiKeys={apiKeys} onCreate={openModal} onRevoke={handleRevoke} />
      <ApiKeyModal open={modalOpen} token={token} onClose={closeModal} onSubmit={handleCreate} />
    </>
  );
}
