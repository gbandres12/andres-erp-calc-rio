import React from "react";
import { ShieldAlert, LogOut, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

export default function AccessBlockedScreen({ lock }) {
  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-5">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-br from-red-600 to-rose-700 px-6 py-8 text-center text-white">
          <div className="w-16 h-16 rounded-full bg-white/15 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-9 h-9" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-rose-100">Acesso bloqueado</p>
          <h1 className="text-2xl font-bold mt-2 leading-tight">{lock?.title || "Pendência de pagamento"}</h1>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed">
            {lock?.message || "Seu acesso ao sistema foi bloqueado por pendência de pagamento."}
          </p>

          <div className="rounded-xl border-2 border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-900 leading-relaxed">
              {lock?.reactivation_message || "Verifique com o administrador as configurações do sistema para reativação."}
            </p>
          </div>

          {lock?.blocked_at && (
            <p className="text-xs text-slate-400">
              Bloqueado em {new Date(lock.blocked_at).toLocaleString("pt-BR")}
            </p>
          )}

          <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
            <Building2 className="w-3.5 h-3.5" />
            Andres Tech • Sistema de Gestão
          </div>

          <Button variant="outline" className="w-full" onClick={() => base44.auth.logout()}>
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </div>
    </div>
  );
}