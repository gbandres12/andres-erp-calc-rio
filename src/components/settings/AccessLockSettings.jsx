import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ShieldAlert, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

const DEFAULTS = {
  is_locked: false,
  title: "Pendência de pagamento",
  message: "Seu acesso ao sistema foi bloqueado por pendência de pagamento.",
  reactivation_message: "Verifique com o administrador as configurações do sistema para reativação.",
  allowed_emails: []
};

export default function AccessLockSettings() {
  const [form, setForm] = useState(DEFAULTS);
  const [emailsText, setEmailsText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.functions.invoke("getSystemLock", {})
      .then((res) => {
        const current = res?.data?.lock;
        if (current) {
          setForm({
            is_locked: Boolean(current.is_locked),
            title: current.title || DEFAULTS.title,
            message: current.message || DEFAULTS.message,
            reactivation_message: current.reactivation_message || DEFAULTS.reactivation_message,
            allowed_emails: current.allowed_emails || []
          });
          setEmailsText((current.allowed_emails || []).join(", "));
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleToggleLock = (value) => {
    if (value && !window.confirm("Bloquear o acesso de todos, exceto os e-mails liberados?")) return;
    handleChange("is_locked", value);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const allowed_emails = emailsText
        .split(/[,;\s]+/)
        .map((email) => email.trim())
        .filter(Boolean);

      await base44.functions.invoke("setSystemLock", { ...form, allowed_emails, allow_admins: false });
      setForm((prev) => ({ ...prev, allowed_emails }));
      toast.success(form.is_locked ? "Bloqueio de acesso ativado" : "Acesso liberado para todos os usuários");
    } catch (error) {
      toast.error(error?.response?.data?.error || "Não foi possível salvar o bloqueio de acesso");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500 py-6">
        <Loader2 className="w-4 h-4 animate-spin" /> Carregando...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className={`rounded-xl border-2 p-4 flex items-start gap-3 ${form.is_locked ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50"}`}>
        <ShieldAlert className={`w-5 h-5 mt-0.5 ${form.is_locked ? "text-red-600" : "text-green-600"}`} />
        <div>
          <p className={`text-sm font-semibold ${form.is_locked ? "text-red-800" : "text-green-800"}`}>
            {form.is_locked ? "Sistema bloqueado" : "Acesso liberado"}
          </p>
          <p className={`text-xs mt-1 ${form.is_locked ? "text-red-700" : "text-green-700"}`}>
            {form.is_locked
              ? "Todos veem a tela de acesso bloqueado, exceto os e-mails liberados abaixo."
              : "Todos os usuários entram normalmente no sistema."}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 p-3 rounded-lg border border-slate-200">
        <div>
          <Label className="text-sm font-semibold">Bloquear acesso ao sistema</Label>
          <p className="text-xs text-slate-500 mt-1">Aplicado a todos os usuários, por pendência de pagamento.</p>
        </div>
        <Switch checked={form.is_locked} onCheckedChange={handleToggleLock} />
      </div>

      <div className="space-y-2">
        <Label>E-mails com acesso liberado</Label>
        <Textarea
          rows={2}
          value={emailsText}
          onChange={(e) => setEmailsText(e.target.value)}
          placeholder="pa6659206@gmail.com, gabriellimaandres@gmail.com"
        />
        <p className="text-xs text-slate-500">Separe os e-mails por vírgula. Só esses usuários entram com o sistema bloqueado.</p>
      </div>

      <div className="space-y-2">
        <Label>Título do bloqueio</Label>
        <Input value={form.title} onChange={(e) => handleChange("title", e.target.value)} placeholder="Pendência de pagamento" />
      </div>

      <div className="space-y-2">
        <Label>Mensagem principal</Label>
        <Textarea rows={2} value={form.message} onChange={(e) => handleChange("message", e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label>Orientação de reativação</Label>
        <Textarea rows={2} value={form.reactivation_message} onChange={(e) => handleChange("reactivation_message", e.target.value)} />
      </div>

      <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
        Salvar configuração
      </Button>
    </div>
  );
}