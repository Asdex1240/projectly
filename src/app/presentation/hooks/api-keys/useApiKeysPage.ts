"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useApiKeysStore } from "@/lib/stores/api-keys-store";
import type { ApiKey, NewApiKey } from "@/app/presentation/types/api-keys/types";

const NETWORK_ERROR = "No se pudo conectar con el servidor";

export function useApiKeysPage() {
  const apiKeys = useApiKeysStore((state) => state.apiKeys);
  const initialized = useApiKeysStore((state) => state.initialized);
  const fetchApiKeys = useApiKeysStore((state) => state.fetchApiKeys);
  const addApiKey = useApiKeysStore((state) => state.addApiKey);
  const revokeApiKey = useApiKeysStore((state) => state.revokeApiKey);

  const [modalOpen, setModalOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    fetchApiKeys()
      .then((ok) => { if (!ok) toast.error("Error al cargar las API keys") })
      .catch(() => toast.error(NETWORK_ERROR));
  }, [fetchApiKeys]);

  const openModal = () => { setToken(null); setModalOpen(true) };
  const closeModal = () => { setToken(null); setModalOpen(false) };

  const handleCreate = async (input: NewApiKey) => {
    try {
      const result = await addApiKey(input);
      if (result.ok) setToken(result.token);
      else toast.error(result.error);
    } catch {
      toast.error(NETWORK_ERROR);
    }
  };

  const handleRevoke = async (apiKey: ApiKey) => {
    try {
      if (await revokeApiKey(apiKey.id)) toast.success(`API key "${apiKey.name}" revocada`);
      else toast.error("Error al revocar la API key");
    } catch {
      toast.error(NETWORK_ERROR);
    }
  };

  return { apiKeys, initialized, modalOpen, token, openModal, closeModal, handleCreate, handleRevoke };
}
