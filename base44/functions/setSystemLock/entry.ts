import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Não autenticado' }, { status: 401 });

    const isAdmin = user.role === 'admin' || user.custom_role === 'admin';
    if (!isAdmin) {
      return Response.json({ error: 'Apenas administradores podem alterar o bloqueio de acesso' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));

    const allowedEmails = Array.isArray(body.allowed_emails)
      ? body.allowed_emails.map((email) => String(email).trim().toLowerCase()).filter(Boolean)
      : [];

    const data = {
      is_locked: Boolean(body.is_locked),
      title: body.title || 'Pendência de pagamento',
      message: body.message || 'Seu acesso ao sistema foi bloqueado por pendência de pagamento.',
      reactivation_message: body.reactivation_message || 'Verifique com o administrador as configurações do sistema para reativação.',
      allowed_emails: allowedEmails,
      allow_admins: body.allow_admins === true,
      blocked_at: body.is_locked ? new Date().toISOString() : null,
      blocked_by: user.email
    };

    const existing = await base44.asServiceRole.entities.SystemLock.filter({}, { sort: '-created_date', limit: 1 });
    const current = existing?.items?.[0];

    const lock = current
      ? await base44.asServiceRole.entities.SystemLock.update(current.id, data)
      : await base44.asServiceRole.entities.SystemLock.create(data);

    return Response.json({ success: true, lock });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}