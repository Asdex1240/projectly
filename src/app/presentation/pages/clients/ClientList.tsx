"use client";

import Link from "next/link";
import { Plus, Trash2, Pencil, Users } from "lucide-react";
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
import type { Client } from "@/app/presentation/types/clients/types";
import { avatarColor, initials } from "@/app/presentation/utils/clients/avatar";

interface ClientListProps {
  clients: Client[];
  onCreate: () => void;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
}

export function ClientList({ clients, onCreate, onEdit, onDelete }: ClientListProps) {
  return (
    <div className="flex flex-col gap-6 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Clientes</h1>
          <p className="text-sm text-muted-foreground">
            {clients.length === 0
              ? "Sin clientes aún"
              : `${clients.length} cliente${clients.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Button onClick={onCreate}>
          <Plus />
          Nuevo cliente
        </Button>
      </div>

      {clients.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-16 text-center text-muted-foreground">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <Users className="size-5" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Sin clientes</p>
            <p className="text-sm">Crea tu primer cliente para empezar.</p>
          </div>
          <Button variant="outline" size="sm" onClick={onCreate}>
            Crear cliente
          </Button>
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          {/* Header */}
          <div className="flex items-center gap-4 border-b bg-muted/50 px-4 py-2.5">
            <div className="flex-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Nombre
            </div>
            <div className="hidden w-44 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:block">
              Empresa
            </div>
            <div className="hidden w-52 text-xs font-medium uppercase tracking-wide text-muted-foreground md:block">
              Contacto
            </div>
            <div className="w-16" />
          </div>

          {/* Rows */}
          <div className="divide-y">
            {clients.map((client) => (
              <div
                key={client.id}
                className="group flex items-center gap-4 px-4 py-3 hover:bg-muted/30 transition-colors"
              >
                <div className="flex flex-1 items-center gap-3 min-w-0">
                  <div
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarColor(client.name)}`}
                  >
                    {initials(client.name)}
                  </div>
                  <Link
                    href={`/clients/${client.id}`}
                    className="truncate text-sm font-medium hover:underline"
                  >
                    {client.name}
                  </Link>
                </div>

                <div className="hidden w-44 truncate text-sm text-muted-foreground sm:block">
                  {client.company || <span className="text-muted-foreground/50">—</span>}
                </div>

                <div className="hidden w-52 truncate text-sm text-muted-foreground md:block">
                  {client.email || client.phone || <span className="text-muted-foreground/50">—</span>}
                </div>

                <div className="flex w-16 shrink-0 justify-end gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(client)}>
                    <Pencil />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-muted-foreground hover:text-destructive"
                        />
                      }
                    >
                      <Trash2 />
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Eliminar cliente</AlertDialogTitle>
                        <AlertDialogDescription>
                          Se eliminará &quot;{client.name}&quot; junto con todas sus cotizaciones y
                          alcances. Esta acción no se puede deshacer.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          variant="destructive"
                          onClick={() => onDelete(client)}
                        >
                          Eliminar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
