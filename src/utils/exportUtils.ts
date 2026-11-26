import { jsPDF } from 'jspdf';
import { DecisionRecord } from '../types/expertSystem';

export function exportDecisionToJson(record: DecisionRecord): void {
  const blob = new Blob([JSON.stringify(record, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ai-decision-arena-${record.id.toLowerCase()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAllHistoryToJson(records: DecisionRecord[]): void {
  const blob = new Blob([JSON.stringify(records, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ai-decision-arena-history-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportDecisionToPdf(record: DecisionRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxTextWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  const addSectionTitle = (title: string) => {
    ensureSpace(32);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(37, 99, 235);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;
  };

  const addWrappedText = (text: string, fontSize = 10, color: [number, number, number] = [30, 41, 59], bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxTextWidth) as string[];
    ensureSpace(lines.length * (fontSize + 4) + 4);
    doc.text(lines, margin, y);
    y += lines.length * (fontSize + 4) + 4;
  };

  // Header Banner
  doc.setFillColor(11, 17, 32);
  doc.rect(0, 0, pageWidth, 86, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text('AI Decision Arena — Diagnostic Audit Report', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Report ID: ${record.id}   |   Domain: ${record.domain.toUpperCase()}   |   Timestamp: ${new Date(record.timestamp).toLocaleString()}`,
    margin,
    60
  );

  y = 112;

  // Executive Conclusion
  addSectionTitle('1. Final Diagnosis & Confidence Estimate');
  addWrappedText(`Decision Verdict: ${record.conclusion.label}`, 12, [15, 23, 42], true);
  addWrappedText(
    `Confidence Estimate: ${record.conclusion.confidence}%${record.conclusion.score !== undefined ? `   |   Domain Score: ${record.conclusion.score}/100` : ''}   |   Engine Execution Time: ${record.executionTimeMs} ms`,
    10,
    [51, 65, 85]
  );
  addWrappedText(record.conclusion.summary, 10, [30, 41, 59]);

  // Input Facts
  addSectionTitle('2. Initial Working Memory (Input Facts)');
  Object.entries(record.inputs).forEach(([key, value]) => {
    addWrappedText(`• ${key}: ${String(value)}`, 9.5, [30, 41, 59]);
  });

  // Matched & Fired Rules
  addSectionTitle(`3. Fired Production Rules (${record.firedRules.length} Executed / ${record.matchedRules.length} Matched)`);
  record.firedRules.forEach((rule, idx) => {
    addWrappedText(
      `${idx + 1}. [${rule.ruleId}] ${rule.ruleName} (Priority: ${rule.priority}, Specificity: ${rule.specificity}, CF: ${rule.combinedCertainty.toFixed(2)})`,
      10,
      [15, 23, 42],
      true
    );
    addWrappedText(`   Explanation: ${rule.explanation}`, 9.5, [71, 85, 105]);
    addWrappedText(`   Derived Facts: ${rule.derivedFacts.join('; ')}`, 9.5, [37, 99, 235]);
  });

  // Inference Execution Steps
  addSectionTitle('4. Forward-Chaining Inference Execution Steps');
  record.inferenceSteps.forEach((step) => {
    addWrappedText(
      `Step ${step.stepNumber} [${step.stage}] — ${step.title}`,
      9.5,
      [15, 23, 42],
      true
    );
    addWrappedText(`   ${step.summary}`, 9, [71, 85, 105]);
  });

  // Recommendations
  addSectionTitle('5. Actionable Recommendations');
  record.conclusion.recommendations.forEach((rec, i) => {
    addWrappedText(`${i + 1}. ${rec}`, 10, [30, 41, 59]);
  });

  if (record.conclusion.fairnessNotes && record.conclusion.fairnessNotes.length > 0) {
    addSectionTitle('6. Algorithmic Transparency & Fairness Notes');
    record.conclusion.fairnessNotes.forEach((note) => {
      addWrappedText(`• ${note}`, 9.5, [71, 85, 105]);
    });
  }

  doc.save(`ai-decision-arena-${record.id.toLowerCase()}.pdf`);
}
