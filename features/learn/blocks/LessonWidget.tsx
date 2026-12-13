"use client";
import { ExcelFillDemo, ExcelMultTable, ExcelRefLab } from "@/features/office/excel/ExcelRefs";
import { ChartChooser, IfTree, LookupAnim, PivotBuilder, SmartTableDemo, SortFilterCF, SumifsAnim, TableFixGame, TextDatePlay } from "@/features/office/excel/ExcelLessons";
import XlLab from "@/features/office/excel/XlLab";
import { BaseLab, CipherLab, HashLab, MorseLab, TextBytesLab } from "@/features/cs/CsWidgets";
import { LABS } from "@/lib/content/lessons/excelLabs";

const W: Record<string, () => React.JSX.Element> = {
  "excel-fill-demo": ExcelFillDemo,
  "excel-ref-lab": ExcelRefLab,
  "excel-mult-table": ExcelMultTable,
  "excel-table-fix": TableFixGame,
  "excel-smart-table": SmartTableDemo,
  "excel-if-tree": IfTree,
  "excel-sumifs": SumifsAnim,
  "excel-lookup": LookupAnim,
  "excel-text-date": TextDatePlay,
  "excel-sort-filter": SortFilterCF,
  "excel-pivot": PivotBuilder,
  "excel-charts": ChartChooser,
  "cs-base": BaseLab,
  "cs-morse": MorseLab,
  "cs-cipher": CipherLab,
  "cs-text": TextBytesLab,
  "cs-hash": HashLab,
};

/** Dars ichidagi interaktiv vidjet */
export default function LessonWidget({ id }: { id: string }) {
  if (id.startsWith("lab:")) {
    const spec = LABS[id.slice(4)];
    return spec ? <XlLab spec={spec} /> : null;
  }
  const C = W[id];
  return C ? <C /> : null;
}
