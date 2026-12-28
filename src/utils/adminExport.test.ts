import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRegistrationsCsv,
  buildUnifiedRegistrationRows,
  formatExportDateTime,
  sanitizeSpreadsheetCell,
} from './adminExport';

test('sanitizeSpreadsheetCell neutralizes spreadsheet formula injection prefixes and newlines', () => {
  assert.equal(sanitizeSpreadsheetCell('=SUM(A1:A5)'), "'=SUM(A1:A5)");
  assert.equal(sanitizeSpreadsheetCell('+5511999998888'), "'+5511999998888");
  assert.equal(sanitizeSpreadsheetCell('-1+1'), "'-1+1");
  assert.equal(sanitizeSpreadsheetCell('@cmd'), "'@cmd");
  assert.equal(sanitizeSpreadsheetCell('Linha 1\nLinha 2'), 'Linha 1 Linha 2');
  assert.equal(sanitizeSpreadsheetCell('Marina Silva'), 'Marina Silva');
  assert.equal(sanitizeSpreadsheetCell(''), '');
});

test('buildUnifiedRegistrationRows merges users and accessRequests by uid and sorts newest first', () => {
  const olderDate = new Date(2026, 11, 20, 9, 15);
  const newerDate = new Date(2026, 11, 28, 14, 30);

  const rows = buildUnifiedRegistrationRows(
    [
      {
        uid: 'u1',
        email: 'ana@empresa.com',
        displayName: 'Ana Google',
        status: 'approved',
        role: 'user',
        notes: 'Cliente VIP',
        createdAt: olderDate,
        updatedAt: olderDate,
      },
      {
        uid: 'u2',
        email: 'ricardoramos021@gmail.com',
        displayName: 'Ricardo Ramos',
        status: 'approved',
        role: 'admin',
        notes: '',
        createdAt: newerDate,
        updatedAt: newerDate,
      },
    ],
    [
      {
        uid: 'u1',
        name: 'Ana Paula Mendes',
        email: 'ana@empresa.com',
        whatsapp: '(11) 99988-7766',
        interest: 'commercial',
        message: 'Uso com equipe de vendas',
        status: 'approved',
        createdAt: olderDate,
        updatedAt: olderDate,
      },
      {
        uid: 'u3',
        name: '=HYPERLINK("https://evil.test","Click")',
        email: 'lead@teste.com',
        whatsapp: '',
        interest: 'personal',
        message: 'Quero testar',
        status: 'pending',
        createdAt: newerDate,
        updatedAt: newerDate,
      },
    ],
  );

  assert.equal(rows.length, 3);

  const mergedAna = rows.find((r) => r['E-mail'] === 'ana@empresa.com');
  assert.ok(mergedAna);
  assert.equal(mergedAna.Nome, 'Ana Paula Mendes');
  assert.equal(mergedAna.WhatsApp, '(11) 99988-7766');
  assert.equal(mergedAna['Foco de Uso'], 'Comercial & Vendas');
  assert.equal(mergedAna['Status do Acesso'], 'Liberado');
  assert.equal(mergedAna['Etapas Liberadas'], 'Todas (Acesso completo)');
  assert.equal(mergedAna['Enviou Pedido'], 'Sim');
  assert.equal(mergedAna['Notas do Admin'], 'Cliente VIP');

  const adminRow = rows.find((r) => r['E-mail'] === 'ricardoramos021@gmail.com');
  assert.ok(adminRow);
  assert.equal(adminRow['Status do Acesso'], 'Administrador');
  assert.equal(adminRow['Etapas Liberadas'], 'Todas (Administrador)');
  assert.equal(adminRow['Enviou Pedido'], 'Não');

  const requestOnly = rows.find((r) => r['E-mail'] === 'lead@teste.com');
  assert.ok(requestOnly);
  assert.equal(requestOnly.Nome.startsWith("'="), true);
  assert.equal(requestOnly['Status do Pedido'], 'Pendente');
  assert.equal(formatExportDateTime(newerDate), '28/12/2026 14:30');
});

test('buildUnifiedRegistrationRows formats custom per-user moduleAccess stages', () => {
  const rows = buildUnifiedRegistrationRows(
    [
      {
        uid: 'u-custom',
        email: 'carlos@empresa.com',
        displayName: 'Carlos Lima',
        status: 'approved',
        role: 'user',
        notes: '',
        moduleAccess: {
          allowDisc: true,
          allowSpin: true,
          allowSwot: false,
          allowW5h2: false,
          allowPdca: false,
          allowDashboard: true,
          allowAi: false,
          allowExport: false,
        },
      },
    ],
    [],
  );

  assert.equal(rows.length, 1);
  assert.equal(
    rows[0]['Etapas Liberadas'],
    'Personalizado: DISC & Perfis, Roteiros SPIN, Dashboard',
  );
});

test('buildRegistrationsCsv outputs UTF-8 BOM, semicolon delimiter, and escaped quotes', () => {
  const csv = buildRegistrationsCsv(
    [
      {
        uid: 'u1',
        email: 'joao@teste.com',
        displayName: 'João "Silva"',
        status: 'pending',
        role: 'user',
        notes: '',
      },
    ],
    [],
  );

  assert.equal(csv.startsWith('\uFEFF"Nome";"E-mail";"WhatsApp"'), true);
  assert.equal(csv.includes('"Etapas Liberadas"'), true);
  assert.equal(csv.includes('"João ""Silva"""'), true);
});
