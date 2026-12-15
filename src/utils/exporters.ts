import * as XLSX from 'xlsx';
import {
  findSwotItem,
  formatBRL,
  formatDateBR,
  SWOT_META,
  SWOT_QUADRANTS,
  type StrategyState,
} from '../types/strategy';

function sanitizeFilename(name: string, fallback: string): string {
  const cleaned = (name || fallback)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return cleaned || fallback;
}

export function exportToExcel(state: StrategyState): { ok: boolean; fallback?: 'csv' } {
  try {
    const wb = XLSX.utils.book_new();

    // Aba 1: Matriz_SWOT
    const swotRows: Array<Record<string, string>> = [];
    SWOT_QUADRANTS.forEach((type) => {
      state.swot[type].forEach((item) => {
        swotRows.push({
          Quadrante: SWOT_META[type].label,
          Item: item.text,
          Impacto: item.impact || 'Médio',
        });
      });
    });
    const wsSwot = XLSX.utils.json_to_sheet(
      swotRows.length > 0 ? swotRows : [{ Quadrante: '', Item: 'Sem itens', Impacto: '' }]
    );
    XLSX.utils.book_append_sheet(wb, wsSwot, 'Matriz_SWOT');

    // Aba 2: Plano_5W2H
    const planRows = state.actions.map((a) => {
      const swot = findSwotItem(state.swot, a.swotId);
      return {
        'Origem SWOT': swot ? `[${SWOT_META[swot.type].label}] ${swot.text}` : 'Livre',
        'What (O quê)': a.what,
        'Why (Meta)': a.why,
        'Where (Onde)': a.where,
        'When (Prazo)': formatDateBR(a.when),
        'Who (Quem)': a.who,
        'How (Como)': a.how,
        'How Much (R$)': Number(a.howMuch) || 0,
        Status: a.status,
        'Fase PDCA': a.phase,
      };
    });
    const ws5w2h = XLSX.utils.json_to_sheet(
      planRows.length > 0 ? planRows : [{ 'What (O quê)': 'Sem ações' }]
    );
    XLSX.utils.book_append_sheet(wb, ws5w2h, 'Plano_5W2H');

    // Aba 3: Ciclo_PDCA
    const pdcaRows = state.actions.map((a) => ({
      'Ação (What)': a.what,
      'Fase Atual': a.phase,
      Ciclo: a.cycle || 1,
      Status: a.status,
      'KPI Meta': a.kpiTarget || '',
      'KPI Atual': a.kpiActual || '',
      'Anotações Check': a.checkNotes || '',
      'Ação Corretiva / Padrão (Act)': a.actNotes || '',
    }));
    const wsPdca = XLSX.utils.json_to_sheet(
      pdcaRows.length > 0 ? pdcaRows : [{ 'Ação (What)': 'Sem ações' }]
    );
    XLSX.utils.book_append_sheet(wb, wsPdca, 'Ciclo_PDCA');

    const safeName = sanitizeFilename(state.projectName, 'matriz_swot_5w2h_pdca');
    XLSX.writeFile(wb, `${safeName}.xlsx`);
    return { ok: true };
  } catch (err) {
    console.error('Erro ao gerar Excel:', err);
    exportToCSV(state);
    return { ok: false, fallback: 'csv' };
  }
}

export function exportToCSV(state: StrategyState): void {
  const headers = [
    'Origem SWOT',
    'What',
    'Why',
    'Where',
    'When',
    'Who',
    'How',
    'How Much (R$)',
    'Status',
    'Fase PDCA',
    'KPI Meta',
    'KPI Atual',
    'Check',
    'Act',
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

  const rows = state.actions.map((a) => {
    const swot = findSwotItem(state.swot, a.swotId);
    return [
      swot ? `[${SWOT_META[swot.type].label}] ${swot.text}` : 'Livre',
      a.what,
      a.why,
      a.where,
      formatDateBR(a.when),
      a.who,
      a.how,
      (Number(a.howMuch) || 0).toFixed(2).replace('.', ','),
      a.status,
      a.phase,
      a.kpiTarget || '',
      a.kpiActual || '',
      a.checkNotes || '',
      a.actNotes || '',
    ]
      .map(esc)
      .join(';');
  });

  const csvContent = '\uFEFF' + [headers.map(esc).join(';'), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(state.projectName, 'plano_5w2h_pdca')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function generateMarkdown(state: StrategyState): string {
  const dateStr = new Date().toLocaleDateString('pt-BR');
  const totalBudget = state.actions.reduce((sum, a) => sum + (Number(a.howMuch) || 0), 0);

  let md = `# ${state.projectName || 'Plano Estratégico: SWOT + 5W2H + PDCA'}\n`;
  md += `_Exportado em ${dateStr}_\n\n`;

  md += `## 1. Matriz SWOT\n\n`;
  SWOT_QUADRANTS.forEach((type) => {
    md += `### ${SWOT_META[type].plural}\n`;
    if (state.swot[type].length === 0) {
      md += `- _Nenhum item_\n`;
    } else {
      state.swot[type].forEach((item) => {
        md += `- **[Impacto ${item.impact || 'Médio'}]** ${item.text}\n`;
      });
    }
    md += `\n`;
  });

  md += `## 2. Plano de Ação 5W2H & Ciclo PDCA\n`;
  md += `**Total de Ações:** ${state.actions.length} | **Investimento Total:** ${formatBRL(totalBudget)}\n\n`;

  if (state.actions.length === 0) {
    md += `_Nenhuma ação cadastrada._\n`;
  } else {
    state.actions.forEach((a, idx) => {
      const swot = findSwotItem(state.swot, a.swotId);
      md += `### ${idx + 1}. ${a.what} — [${a.status} | PDCA: ${a.phase} • Ciclo #${a.cycle || 1}]\n`;
      if (swot) {
        md += `- **Origem SWOT:** [${SWOT_META[swot.type].label}] ${swot.text}\n`;
      }
      md += `- **Why (Meta):** ${a.why}\n`;
      md += `- **Where:** ${a.where || '—'} | **When:** ${formatDateBR(a.when)} | **Who:** ${a.who || '—'}\n`;
      md += `- **How:** ${a.how || '—'}\n`;
      md += `- **How Much:** ${formatBRL(a.howMuch)}\n`;
      if (a.kpiTarget || a.kpiActual) {
        md += `- **KPI:** Meta: ${a.kpiTarget || '—'} | Atual: ${a.kpiActual || '—'}\n`;
      }
      if (a.checkNotes) md += `- **Check:** ${a.checkNotes}\n`;
      if (a.actNotes) md += `- **Act:** ${a.actNotes}\n`;
      md += `\n`;
    });
  }

  return md;
}

export function downloadMarkdown(state: StrategyState): void {
  const blob = new Blob([generateMarkdown(state)], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(state.projectName, 'relatorio_swot_5w2h_pdca')}.md`;
  link.click();
  URL.revokeObjectURL(url);
}
