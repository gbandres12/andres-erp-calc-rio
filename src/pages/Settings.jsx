import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings as SettingsIcon, Save, Building2, Bell, Shield, ShieldAlert, Palette, RefreshCw, Bot, Lock } from "lucide-react";
import FinancialAlertsSettings from "@/components/settings/FinancialAlertsSettings";
import DeletionPasswordSettings from "@/components/settings/DeletionPasswordSettings";
import AccessLockSettings from "@/components/settings/AccessLockSettings";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  const [user, setUser] = useState(null);
  const [selectedCompanyId] = useState(localStorage.getItem('selectedCompanyId'));
  const [settings, setSettings] = useState({
    notifications_enabled: true,
    email_notifications: true,
    low_stock_alerts: true,
    transfer_alerts: true,
    refresh_interval: "0",
    theme: "light"
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      const savedSettings = userData.settings || {};
      setUser(userData);
      setSettings(current => ({ ...current, ...savedSettings, theme: userData.dark_mode ? "dark" : "light" }));
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      const darkMode = settings.theme === "dark";
      await base44.auth.updateMe({ settings, dark_mode: darkMode });
      document.documentElement.classList.toggle("dark", darkMode);
      setUser(current => ({ ...current, dark_mode: darkMode }));
      toast.success("Configurações salvas com sucesso!");
    } catch (error) {
      toast.error("Erro ao salvar configurações");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Configurações</h1>
        <p className="text-slate-500 mt-1">Gerencie as configurações do sistema</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">Geral</TabsTrigger>
          <TabsTrigger value="notifications">Notificações</TabsTrigger>
          <TabsTrigger value="alerts">Alertas Financeiros</TabsTrigger>
          <TabsTrigger value="security">Segurança</TabsTrigger>
          <TabsTrigger value="access">Bloqueio de Acesso</TabsTrigger>
          <TabsTrigger value="appearance">Aparência</TabsTrigger>
          <TabsTrigger value="integrations">Integrações</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                <CardTitle>Configurações Gerais</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nome da Empresa</Label>
                <Input placeholder="Nome da sua empresa" />
              </div>
              <div className="space-y-2">
                <Label>Email de Contato</Label>
                <Input type="email" placeholder="contato@empresa.com" />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input placeholder="(00) 0000-0000" />
              </div>
              <div className="space-y-2">
                <Label>Fuso Horário</Label>
                <Input value="America/Sao_Paulo" disabled className="bg-slate-100" />
              </div>

              <div className="space-y-2">
                <Label>Intervalo de Atualização Automática (Dados)</Label>
                <div className="flex items-center gap-2 p-3 border rounded-lg bg-slate-50">
                  <RefreshCw className="w-5 h-5 text-blue-600" />
                  <select 
                    className="flex-1 bg-transparent border-none text-sm focus:ring-0"
                    value={settings.refresh_interval}
                    onChange={(e) => {
                      setSettings({...settings, refresh_interval: e.target.value});
                      // Save to local storage for immediate effect in Layout without fetch
                      localStorage.setItem('refresh_interval', e.target.value);
                    }}
                  >
                    <option value="0">Manual (Sem atualização automática)</option>
                    <option value="60000">1 Minuto</option>
                    <option value="300000">5 Minutos</option>
                    <option value="600000">10 Minutos</option>
                    <option value="1800000">30 Minutos</option>
                  </select>
                </div>
                <p className="text-xs text-slate-500">Define com que frequência os dados da tela são recarregados automaticamente.</p>
              </div>

              <Button onClick={handleSaveSettings}>
                <Save className="w-4 h-4 mr-2" />
                Salvar Alterações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-blue-600" />
                <CardTitle>Notificações</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Notificações do Sistema</p>
                  <p className="text-sm text-slate-500">Receber notificações gerais do sistema</p>
                </div>
                <Switch 
                  checked={settings.notifications_enabled}
                  onCheckedChange={(checked) => setSettings({...settings, notifications_enabled: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Notificações por Email</p>
                  <p className="text-sm text-slate-500">Receber alertas importantes por email</p>
                </div>
                <Switch 
                  checked={settings.email_notifications}
                  onCheckedChange={(checked) => setSettings({...settings, email_notifications: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Alertas de Estoque Baixo</p>
                  <p className="text-sm text-slate-500">Notificar quando produtos atingirem estoque mínimo</p>
                </div>
                <Switch 
                  checked={settings.low_stock_alerts}
                  onCheckedChange={(checked) => setSettings({...settings, low_stock_alerts: checked})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Alertas de Transferências</p>
                  <p className="text-sm text-slate-500">Notificar sobre transferências pendentes</p>
                </div>
                <Switch 
                  checked={settings.transfer_alerts}
                  onCheckedChange={(checked) => setSettings({...settings, transfer_alerts: checked})}
                />
              </div>
              <Button onClick={handleSaveSettings}>
                <Save className="w-4 h-4 mr-2" />
                Salvar Preferências
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts">
          <FinancialAlertsSettings />
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <CardTitle>Segurança</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Autenticação:</strong> Gerenciada automaticamente pela plataforma Base44
                </p>
              </div>
              <div className="space-y-2">
                <Label>Permissões do Usuário</Label>
                <Input value={user?.role || 'user'} disabled className="bg-slate-100" />
                <p className="text-xs text-slate-500">
                  Contate o administrador para alterar suas permissões
                </p>
              </div>
              <div className="space-y-2">
                <Label>Sessão Ativa</Label>
                <div className="p-3 border rounded-lg">
                  <p className="text-sm text-slate-600">Conectado como: <strong>{user?.email}</strong></p>
                  <p className="text-xs text-slate-500 mt-1">Último acesso: {new Date().toLocaleString('pt-BR')}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <div className="flex items-center gap-2 mb-4">
                  <Lock className="h-5 w-5 text-violet-600" />
                  <h3 className="font-semibold text-slate-900">Senha de Exclusão</h3>
                </div>
                <DeletionPasswordSettings />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-600" />
                <CardTitle>Bloqueio de Acesso</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <AccessLockSettings />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Palette className="h-5 w-5 text-blue-600" />
                <CardTitle>Aparência</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Tema do Sistema</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div 
                    className={`p-4 border-2 rounded-lg cursor-pointer ${settings.theme === 'light' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}
                    onClick={() => { setSettings({...settings, theme: 'light'}); document.documentElement.classList.remove('dark'); }}
                  >
                    <div className="w-full h-20 !bg-white rounded mb-2 border"></div>
                    <p className="text-sm font-medium text-center">Claro</p>
                  </div>
                  <div 
                    className={`p-4 border-2 rounded-lg cursor-pointer ${settings.theme === 'dark' ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}
                    onClick={() => { setSettings({...settings, theme: 'dark'}); document.documentElement.classList.add('dark'); }}
                  >
                    <div className="w-full h-20 bg-slate-800 rounded mb-2 border"></div>
                    <p className="text-sm font-medium text-center">Escuro</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500">A preferência é salva para este usuário.</p>
              </div>
              <Button onClick={handleSaveSettings}>
                <Save className="w-4 h-4 mr-2" />
                Salvar Preferências
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-blue-600" />
                <CardTitle>Integrações (Telegram)</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-slate-50 border rounded-lg">
                <h3 className="font-semibold text-slate-900 mb-2">SalesBot (Vendas)</h3>
                <p className="text-sm text-slate-500 mb-4">
                  Configure o Webhook para conectar o bot de vendas do Telegram ao sistema.
                  Certifique-se de que o token SALES_BOT_TOKEN está configurado nos segredos.
                </p>
                
                <div className="mb-4 p-3 bg-slate-100 rounded-md border border-slate-200">
                  <p className="text-xs font-semibold text-slate-700 mb-1">URL do Webhook (Manual):</p>
                  <code className="text-xs text-slate-600 break-all select-all">
                    {window.location.origin}/functions/salesWebhook
                  </code>
                </div>

                <Button 
                  onClick={async () => {
                    try {
                      const toastId = toast.loading("Configurando Webhook...");
                      const { data } = await base44.functions.invoke("setupSalesBotWebhook", { 
                        baseUrl: window.location.origin 
                      });
                      
                      if (data.ok) {
                        toast.success("Webhook configurado com sucesso!", { id: toastId });
                      } else {
                        toast.error("Erro ao configurar: " + (data.description || data.error), { id: toastId });
                      }
                    } catch (e) {
                      toast.error("Erro na requisição: " + e.message);
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Bot className="w-4 h-4 mr-2" />
                  Configurar Webhook SalesBot
                </Button>
              </div>

              <div className="p-4 bg-slate-50 border rounded-lg">
                <h3 className="font-semibold text-slate-900 mb-2">FinanceiroBot (Geral)</h3>
                <p className="text-sm text-slate-500 mb-4">
                  Bot principal para gestão financeira e administrativa.
                  Usa o token TELEGRAM_BOT_TOKEN.
                </p>
                 <Button 
                  onClick={async () => {
                     try {
                      const toastId = toast.loading("Configurando Webhook Financeiro...");
                      toast.info("Configuração manual necessária ou função pendente.");
                    } catch (e) {
                      toast.error("Erro: " + e.message);
                    }
                  }}
                  variant="outline"
                  disabled
                >
                  <Bot className="w-4 h-4 mr-2" />
                  Configurar Webhook Financeiro (Em breve)
                </Button>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold text-slate-900 mb-1">🤖 Agente Comercial Mucajaí</h3>
                <p className="text-sm text-slate-500 mb-4">
                  Conecte seu Telegram ao agente comercial inteligente da unidade Mucajaí.
                  Consulte vendas, financeiro e clientes diretamente pelo Telegram.
                </p>
                <a
                  href={base44.agents.getTelegramConnectURL('mucajai_comercial')}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                    <Bot className="w-4 h-4 mr-2" />
                    Conectar no Telegram — Mucajaí Comercial
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}