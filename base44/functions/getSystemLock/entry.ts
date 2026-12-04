import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const DEFAULTS = {
  is_locked: false,
  title: 'Pendência de pagamento',
  message: 'Seu acesso ao sistema foi bloqueado por pendência de pagamento.',
  reactivation_message: 'Verifique com o administrador as configurações do sistema para reativação.',
  allowed_emails: [],
  allow_admins: false,
  blocked_at: null
};

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Não autenticado' }, { status: 401 });

    const existing = await base44.asServiceRole.entities.SystemLock.filter({}, { sort: '-created_date', limit: 1 });
    const current = existing?.items?.[0];

    if (!current) return Response.json({ lock: DEFAULTS });

    return Response.json({
      lock: {
        is_locked: Boolean(current.is_locked),
        title: current.title || DEFAULTS.title,
        message: current.message || DEFAULTS.message,
        reactivation_message: current.reactivation_message || DEFAULTS.reactivation_message,
        allowed_emails: Array.isArray(current.allowed_emails) ? current.allowed_emails : [],
        allow_admins: current.allow_admins === true,
        blocked_at: current.blocked_at || null
      }
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}