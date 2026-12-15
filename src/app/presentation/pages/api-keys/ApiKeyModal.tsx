"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Copy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { NewApiKey } from "@/app/presentation/types/api-keys/types";
import { todayIso } from "@/app/presentation/utils/format";

interface ApiKeyModalProps {
  open: boolean;
  token: string | null;
  onClose: () => void;
  onSubmit: (input: NewApiKey) => Promise<void>;
}

export function ApiKeyModal({ open, token, onClose, onSubmit }: ApiKeyModalProps) {
  return (
    <Dialog
      open={open}
      // Con el token a la vista, un clic fuera o Escape no deben perderlo.
      disablePointerDismissal={!!token}
      onOpenChange={(next, details) => {
        if (next || (token && details.reason === "escape-key")) return;
        onClose();
      }}
    >
      <DialogContent>
        {token ? (
          <TokenReveal token={token} onClose={onClose} />
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Nueva API key</DialogTitle>
            </DialogHeader>
            {open && <ApiKeyForm onSubmit={onSubmit} onClose={onClose} />}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function TokenReveal({ token, onClose }: { token: string; onClose: () => void }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(token);
      toast.success("API key copiada");
    } catch {
      toast.error("No se pudo copiar. Selecciona el texto y cópialo.");
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Copia tu API key</DialogTitle>
        <DialogDescription>
          Guárdala ahora: no podrás volver a verla.
        </DialogDescription>
      </DialogHeader>
      <div className="flex gap-2">
        <Input
          className="h-9 bg-background font-mono text-xs"
          value={token}
          readOnly
          aria-label="API key"
          onFocus={(e) => e.target.select()}
        />
        <Button type="button" variant="outline" size="icon" aria-label="Copiar" onClick={copy}>
          <Copy />
        </Button>
      </div>
      <DialogFooter>
        <Button onClick={onClose}>Listo</Button>
      </DialogFooter>
    </>
  );
}

function ApiKeyForm({
  onSubmit,
  onClose,
}: {
  onSubmit: (input: NewApiKey) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    await onSubmit({
      name: name.trim(),
      // La key vale hasta el final del día elegido, en hora local.
      expiresAt: expiresOn ? new Date(`${expiresOn}T23:59:59`).toISOString() : null,
    });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="space-y-1.5">
        <Label htmlFor="api-key-name" className="text-xs font-medium">Nombre</Label>
        <Input
          id="api-key-name"
          className="h-9 bg-background"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="integracion-ci"
          maxLength={100}
          required
          autoFocus
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="api-key-expires" className="text-xs font-medium">Expira (opcional)</Label>
        <Input
          id="api-key-expires"
          className="h-9 bg-background"
          type="date"
          min={todayIso()}
          value={expiresOn}
          onChange={(e) => setExpiresOn(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">Si la dejas vacía, la key no expira.</p>
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Creando…" : "Crear API key"}
        </Button>
      </DialogFooter>
    </form>
  );
}
