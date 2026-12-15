"use client";

import { KeyRound, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { MAX_API_KEYS } from "@/lib/stores/api-keys-store";
import type { ApiKey } from "@/app/presentation/types/api-keys/types";
import { fmtDate } from "@/app/presentation/utils/format";

interface ApiKeyListProps {
  apiKeys: ApiKey[];
  onCreate: () => void;
  onRevoke: (apiKey: ApiKey) => void;
}

export function ApiKeyList({ apiKeys, onCreate, onRevoke }: ApiKeyListProps) {
  const limitReached = apiKeys.length >= MAX_API_KEYS;

  return (
    <div className="flex flex-col gap-6 pb-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold">API keys</h1>
          <p className="text-sm text-muted-foreground">
            Permiten que otras aplicaciones lean, modifiquen y borren tus clientes, cotizaciones,
            alcances y perfil.
          </p>
          <p className="text-sm text-muted-foreground">
            {apiKeys.length} de {MAX_API_KEYS} en uso
            {limitReached && ". Revoca una para crear otra."}
          </p>
        </div>
        <Button onClick={onCreate} disabled={limitReached} className="shrink-0">
          <Plus />
          Nueva API key
        </Button>
      </div>

      {apiKeys.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <KeyRound className="size-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Sin API keys</p>
            <p className="text-sm">Crea una para conectar una integración.</p>
          </div>
          <Button variant="outline" size="sm" onClick={onCreate}>
            Crear API key
          </Button>
        </div>
      ) : (
        <div className="divide-y rounded-lg border">
          {apiKeys.map((apiKey) => {
            const expired = !!apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date();

            return (
              <div key={apiKey.id} className="flex items-center gap-4 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{apiKey.name}</span>
                    {expired && <Badge variant="destructive">Expirada</Badge>}
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">pk_••••{apiKey.lastFour}</p>
                  <p className="text-xs text-muted-foreground">
                    Creada: {fmtDate(apiKey.createdAt)} · Expira:{" "}
                    {apiKey.expiresAt ? fmtDate(apiKey.expiresAt) : "nunca"} · Último uso:{" "}
                    {apiKey.lastUsedAt ? fmtDate(apiKey.lastUsedAt) : "sin usar"}
                  </p>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Revocar ${apiKey.name}`}
                        className="text-muted-foreground hover:text-destructive"
                      />
                    }
                  >
                    <Trash2 />
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Revocar API key</AlertDialogTitle>
                      <AlertDialogDescription>
                        Las integraciones que usen &quot;{apiKey.name}&quot; dejarán de funcionar.
                        Esta acción no se puede deshacer.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction variant="destructive" onClick={() => onRevoke(apiKey)}>
                        Revocar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
