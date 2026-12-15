import { jsPDF } from 'jspdf';
import { getDiscProfilesByMode } from '../data/personalDiscSpinData';
import type { SavedPlaybook } from '../types/discSpin';
import type { AppMode } from '../types/strategy';

export function exportPlaybookToPdf(
  playbook: SavedPlaybook,
  mode: AppMode = 'commercial',
): string {
  const isPersonal = mode === 'personal';
  const profile = getDiscProfilesByMode(mode)[playbook.profile];
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const margin = 16;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
  };

  const writeWrapped = (
    text: string,
    options: { size?: number; bold?: boolean; italic?: boolean; color?: [number, number, number]; indent?: number; lineHeight?: number } = {},
  ) => {
    const {
      size = 10,
      bold = false,
      italic = false,
      color = [30, 41, 59],
      indent = 0,
      lineHeight = 5,
    } = options;

    doc.setFont('helvetica', bold ? (italic ? 'bolditalic' : 'bold') : italic ? 'italic' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);

    const lines = doc.splitTextToSize(text, contentWidth - indent) as string[];
    ensureSpace(lines.length * lineHeight + 2);
    doc.text(lines, margin + indent, y);
    y += lines.length * lineHeight;
  };

  // Header
  writeWrapped(
    isPersonal
      ? 'REFLEXÃO PESSOAL GUIADA · DISC × SPIN'
      : 'ROTEIRO DE REUNIÃO CONSULTIVA · DISC × SPIN',
    {
      size: 9,
      bold: true,
      color: [79, 70, 229],
      lineHeight: 4.5,
    },
  );
  y += 1.5;

  writeWrapped(
    playbook.clientName || (isPersonal ? 'Minha Análise Pessoal' : 'Reunião de Descoberta'),
    {
      size: 16,
      bold: true,
      color: [15, 23, 42],
      lineHeight: 7,
    },
  );

  const metaLine = [
    playbook.company
      ? `${isPersonal ? 'Área / Foco' : 'Empresa'}: ${playbook.company}`
      : null,
    `Perfil: ${profile.nomeCompleto} (${profile.eixo})`,
    `Data: ${new Date().toLocaleDateString('pt-BR')}`,
  ]
    .filter(Boolean)
    .join('  |  ');

  writeWrapped(metaLine, {
    size: 9.5,
    color: [100, 116, 139],
    lineHeight: 5,
  });

  y += 2;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  // Behavioral Briefing
  writeWrapped(isPersonal ? 'Diretriz de Autodesenvolvimento' : 'Diretriz Comportamental', {
    size: 11,
    bold: true,
    color: [15, 23, 42],
    lineHeight: 5.5,
  });
  writeWrapped(`Ritmo recomendado: ${profile.ritmo_geral}`, { size: 9.5, color: [51, 65, 85] });
  writeWrapped(
    `${isPersonal ? 'Como potencializar' : 'Como conduzir'}: ${profile.comoLidar}`,
    { size: 9.5, color: [51, 65, 85] },
  );
  writeWrapped(`Comunicação: ${profile.estiloComunicacao}`, { size: 9.5, color: [51, 65, 85] });
  y += 4;

  // SPIN Stages
  profile.etapas.forEach((etapa) => {
    const st = playbook.stages[etapa.codigo];
    ensureSpace(26);

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;

    const statusTag = st.checked ? '[Concluída]' : '[Pendente]';
    writeWrapped(`${etapa.etapa} — Intensidade: ${etapa.intensidade}  ${statusTag}`, {
      size: 11,
      bold: true,
      color: [15, 23, 42],
      lineHeight: 5.5,
    });
    writeWrapped(`Objetivo: ${etapa.objetivo}`, { size: 9.5, color: [71, 85, 105] });
    y += 1.5;

    const questions = [
      ...st.selectedQuestions,
      ...(st.customQuestion.trim() ? [st.customQuestion.trim()] : []),
    ];

    writeWrapped(
      isPersonal ? 'Perguntas de reflexão escolhidas:' : 'Perguntas selecionadas:',
      { size: 9.5, bold: true, color: [30, 41, 59] },
    );
    if (questions.length === 0) {
      writeWrapped('Nenhuma pergunta selecionada.', {
        size: 9.5,
        italic: true,
        color: [148, 163, 184],
        indent: 4,
      });
    } else {
      questions.forEach((q) => {
        writeWrapped(`• "${q}"`, {
          size: 9.5,
          italic: true,
          color: [30, 41, 59],
          indent: 3,
        });
      });
    }

    if (st.notes.trim()) {
      y += 1.5;
      writeWrapped(
        `${isPersonal ? 'Minhas reflexões e insights' : 'Anotações da reunião'}: ${st.notes.trim()}`,
        {
          size: 9.5,
          color: [51, 65, 85],
          indent: 2,
        },
      );
    }

    y += 1.5;
    writeWrapped(`Evitar: ${etapa.evitar}`, {
      size: 9,
      color: [185, 28, 28],
    });
    y += 3;
  });

  const normalized = (playbook.clientName || 'roteiro-disc-spin')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const filename = `${normalized || 'roteiro-disc-spin'}-${playbook.profile}.pdf`;
  doc.save(filename);
  return filename;
}
