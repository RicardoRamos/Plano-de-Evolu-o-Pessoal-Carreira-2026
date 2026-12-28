import * as XLSX from 'xlsx';
import type { AccessRequestRecord, UserAccessRecord } from '../contexts/AuthAccessContext';
import {
  sanitizeOptionalUserPolicy,
  summarizeAccessPolicy,
  type AccessPolicy,
  type AccessRequestStatus,
  type StoredUserStatus,
} from './accessControl';

export interface TimestampLike {
  toDate?: () => Date;
}

export interface ExportableUserRecord {
  uid: string;
  email: string;
  displayName: string;
  status: StoredUserStatus;
  role: 'user' | 'admin';
  notes: string;
  moduleAccess?: AccessPolicy | null;
  createdAt?: TimestampLike | Date | null;
  updatedAt?: TimestampLike | Date | null;
}

export interface ExportableRequestRecord {
  uid: string;
  name: string;
  email: string;
  whatsapp: string;
  interest: 'personal' | 'commercial' | 'both';
  message: string;
  status: AccessRequestStatus;
  createdAt?: TimestampLike | Date | null;
  updatedAt?: TimestampLike | Date | null;
}

export interface UnifiedRegistrationRow {
  Nome: string;
  'E-mail': string;
  WhatsApp: string;
  'Foco de Uso': string;
  'Status do Acesso': string;
  'Etapas Liberadas': string;
  Perfil: string;
  'Enviou Pedido': string;
  'Status do Pedido': string;
  'Observação do Usuário': string;
  'Notas do Admin': string;
  'Cadastrado em': string;
  'Atualizado em': string;
}

const USER_STATUS_LABELS: Record<StoredUserStatus, string> = {
  pending: 'Aguardando',
  approved: 'Liberado',
  blocked: 'Bloqueado',
};

const REQUEST_STATUS_LABELS: Record<AccessRequestStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  rejected: 'Recusado',
};

const INTEREST_LABELS: Record<'personal' | 'commercial' | 'both', string> = {
  personal: 'Análise Pessoal',
  commercial: 'Comercial & Vendas',
  both: 'Pessoal + Comercial',
};

/**
 * Neutralizes leading formula characters (=, +, -, @, tab, CR) so untrusted
 * user fields cannot execute formulas when opened in Excel or Google Sheets.
 */
export function sanitizeSpreadsheetCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function toDateObj(ts?: TimestampLike | Date | null): Date | null {
  if (!ts) return null;
  if (ts instanceof Date) return Number.isNaN(ts.getTime()) ? null : ts;
  if (typeof ts.toDate === 'function') {
    const d = ts.toDate();
    return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
  }
  return null;
}

export function formatExportDateTime(ts?: TimestampLike | Date | null): string {
  const date = toDateObj(ts);
  if (!date) return '-';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function getTimeMs(ts?: TimestampLike | Date | null): number {
  const d = toDateObj(ts);
  return d ? d.getTime() : 0;
}

export function buildUnifiedRegistrationRows(
  users: ExportableUserRecord[],
  requests: ExportableRequestRecord[],
): UnifiedRegistrationRow[] {
  const byUid = new Map<
    string,
    { user?: ExportableUserRecord; request?: ExportableRequestRecord; sortMs: number }
  >();

  for (const u of users) {
    const ms = Math.max(getTimeMs(u.updatedAt), getTimeMs(u.createdAt));
    byUid.set(u.uid, { user: u, sortMs: ms });
  }

  for (const req of requests) {
    const existing = byUid.get(req.uid);
    const reqMs = Math.max(getTimeMs(req.updatedAt), getTimeMs(req.createdAt));
    if (existing) {
      existing.request = req;
      existing.sortMs = Math.max(existing.sortMs, reqMs);
    } else {
      byUid.set(req.uid, { request: req, sortMs: reqMs });
    }
  }

  return Array.from(byUid.values())
    .sort((a, b) => b.sortMs - a.sortMs)
    .map(({ user, request }) => {
      const name = request?.name || user?.displayName || '-';
      const email = user?.email || request?.email || '-';
      const accessStatus = user
        ? user.role === 'admin'
          ? 'Administrador'
          : USER_STATUS_LABELS[user.status]
        : request
          ? REQUEST_STATUS_LABELS[request.status]
          : 'Aguardando';
      const createdAt = user?.createdAt ?? request?.createdAt ?? null;
      const updatedAt =
        getTimeMs(user?.updatedAt) >= getTimeMs(request?.updatedAt)
          ? (user?.updatedAt ?? request?.updatedAt ?? null)
          : (request?.updatedAt ?? user?.updatedAt ?? null);

      const customPolicy = sanitizeOptionalUserPolicy(user?.moduleAccess);
      const stagesLabel =
        user?.role === 'admin'
          ? 'Todas (Administrador)'
          : user?.status === 'blocked'
            ? 'Bloqueado (Regra global)'
            : customPolicy
              ? (() => {
                  const summary = summarizeAccessPolicy(customPolicy);
                  return summary.openItems.length > 0
                    ? `Personalizado: ${summary.openItems.map((i) => i.shortLabel).join(', ')}`
                    : 'Personalizado: Nenhuma etapa';
                })()
              : user?.status === 'approved'
                ? 'Todas (Acesso completo)'
                : 'Regra global';

      return {
        Nome: sanitizeSpreadsheetCell(name),
        'E-mail': sanitizeSpreadsheetCell(email),
        WhatsApp: sanitizeSpreadsheetCell(request?.whatsapp || '-'),
        'Foco de Uso': request ? INTEREST_LABELS[request.interest] || request.interest : '-',
        'Status do Acesso': accessStatus,
        'Etapas Liberadas': stagesLabel,
        Perfil: user?.role === 'admin' ? 'Administrador' : 'Usuário',
        'Enviou Pedido': request ? 'Sim' : 'Não',
        'Status do Pedido': request ? REQUEST_STATUS_LABELS[request.status] : '-',
        'Observação do Usuário': sanitizeSpreadsheetCell(request?.message || ''),
        'Notas do Admin': sanitizeSpreadsheetCell(user?.notes || ''),
        'Cadastrado em': formatExportDateTime(createdAt),
        'Atualizado em': formatExportDateTime(updatedAt),
      };
    });
}

export function buildRegistrationsCsv(
  users: ExportableUserRecord[],
  requests: ExportableRequestRecord[],
): string {
  const rows = buildUnifiedRegistrationRows(users, requests);
  const headers: Array<keyof UnifiedRegistrationRow> = [
    'Nome',
    'E-mail',
    'WhatsApp',
    'Foco de Uso',
    'Status do Acesso',
    'Etapas Liberadas',
    'Perfil',
    'Enviou Pedido',
    'Status do Pedido',
    'Observação do Usuário',
    'Notas do Admin',
    'Cadastrado em',
    'Atualizado em',
  ];

  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    headers.map(esc).join(';'),
    ...rows.map((row) => headers.map((h) => esc(row[h])).join(';')),
  ];

  return `\uFEFF${lines.join('\r\n')}`;
}

function getExportDateSlug(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function exportAdminRegistrationsExcel(
  users: UserAccessRecord[],
  requests: AccessRequestRecord[],
): { ok: boolean; count: number; fallback?: 'csv' } {
  const unifiedRows = buildUnifiedRegistrationRows(users, requests);
  const dateSlug = getExportDateSlug();

  try {
    const wb = XLSX.utils.book_new();

    // Aba 1: Cadastros unificados (Usuários + Pedidos)
    const wsUnified = XLSX.utils.json_to_sheet(
      unifiedRows.length > 0
        ? unifiedRows
        : [{ Nome: 'Nenhum cadastro encontrado' }],
    );
    wsUnified['!cols'] = [
      { wch: 26 },
      { wch: 30 },
      { wch: 18 },
      { wch: 22 },
      { wch: 16 },
      { wch: 32 },
      { wch: 15 },
      { wch: 14 },
      { wch: 16 },
      { wch: 36 },
      { wch: 28 },
      { wch: 18 },
      { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, wsUnified, 'Cadastros_Completos');

    // Aba 2: Pedidos de acesso
    const requestRows = requests.map((req) => ({
      Nome: sanitizeSpreadsheetCell(req.name),
      'E-mail': sanitizeSpreadsheetCell(req.email),
      WhatsApp: sanitizeSpreadsheetCell(req.whatsapp || '-'),
      'Foco de Uso': INTEREST_LABELS[req.interest] || req.interest,
      'Status do Pedido': REQUEST_STATUS_LABELS[req.status],
      Observação: sanitizeSpreadsheetCell(req.message || ''),
      'Enviado em': formatExportDateTime(req.createdAt),
      'Atualizado em': formatExportDateTime(req.updatedAt),
    }));
    const wsRequests = XLSX.utils.json_to_sheet(
      requestRows.length > 0
        ? requestRows
        : [{ Nome: 'Nenhum pedido encontrado' }],
    );
    wsRequests['!cols'] = [
      { wch: 26 },
      { wch: 30 },
      { wch: 18 },
      { wch: 22 },
      { wch: 16 },
      { wch: 38 },
      { wch: 18 },
      { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, wsRequests, 'Pedidos_de_Acesso');

    // Aba 3: Contas Google cadastradas
    const userRows = users.map((u) => ({
      Nome: sanitizeSpreadsheetCell(u.displayName),
      'E-mail': sanitizeSpreadsheetCell(u.email),
      Perfil: u.role === 'admin' ? 'Administrador' : 'Usuário',
      'Status do Acesso': USER_STATUS_LABELS[u.status],
      'Notas do Admin': sanitizeSpreadsheetCell(u.notes || ''),
      'Criado em': formatExportDateTime(u.createdAt),
      'Atualizado em': formatExportDateTime(u.updatedAt),
    }));
    const wsUsers = XLSX.utils.json_to_sheet(
      userRows.length > 0
        ? userRows
        : [{ Nome: 'Nenhum usuário encontrado' }],
    );
    wsUsers['!cols'] = [
      { wch: 26 },
      { wch: 30 },
      { wch: 15 },
      { wch: 16 },
      { wch: 30 },
      { wch: 18 },
      { wch: 18 },
    ];
    XLSX.utils.book_append_sheet(wb, wsUsers, 'Contas_Google');

    XLSX.writeFile(wb, `cadastros_hub_estrategico_${dateSlug}.xlsx`);
    return { ok: true, count: unifiedRows.length };
  } catch (err) {
    console.error('Erro ao gerar planilha Excel de cadastros:', err);
    exportAdminRegistrationsCsv(users, requests);
    return { ok: false, count: unifiedRows.length, fallback: 'csv' };
  }
}

export function exportAdminRegistrationsCsv(
  users: UserAccessRecord[],
  requests: AccessRequestRecord[],
): { count: number } {
  const csv = buildRegistrationsCsv(users, requests);
  const count = buildUnifiedRegistrationRows(users, requests).length;
  const dateSlug = getExportDateSlug();

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cadastros_hub_estrategico_${dateSlug}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { count };
}
