import Papa from 'papaparse';
import type { StockRowInput } from '@/lib/validation';

export const PUBLIC_STOCK_COLUMNS = [
  'genericName',
  'brandName',
  'strength',
  'form',
  'schedule',
  'status',
  'mrpInr',
  'unit',
] as const;

export type PublicStockColumn = (typeof PUBLIC_STOCK_COLUMNS)[number];

export const SAMPLE_DEMO_CSV = [
  'Generic Name,Brand,Strength,Dosage Form,Schedule,Availability,MRP (INR),Pack Size,Patient Name,Phone,Cost Price',
  'Paracetamol,SampleDol 500,500 mg,Tablet,OTC,in_stock,18,strip of 15,Sample Patient R. Kumar,9800000001,11',
  'Metformin,SampleFormin 500,500 mg,Tablet,H,low_stock,42,strip of 20,Sample Patient S. Devi,9800000002,28',
  ',SampleMissing 250,250 mg,Capsule,H1,in_stock,95,strip of 10,,,',
  'Amoxicillin,SampleMox 500,500 mg,Capsule,H2,available,-15,strip of 10,,,',
  '<script>alert(1)</script>Cetirizine,SampleCet 10,10 mg,Tablet,OTC,out_of_stock,20,strip of 10,,,',
].join('\n');

const COLUMN_ALIASES: Record<PublicStockColumn, readonly string[]> = {
  genericName: [
    'genericname',
    'generic name',
    'generic',
    'salt',
    'composition',
    'molecule',
    'drug name',
    'medicine',
    'medicine name',
  ],
  brandName: [
    'brandname',
    'brand name',
    'brand',
    'trade name',
    'product',
    'product name',
    'item name',
  ],
  strength: ['strength', 'dose', 'dosage', 'potency'],
  form: ['form', 'dosage form', 'preparation', 'drug form'],
  schedule: ['schedule', 'drug schedule', 'rx', 'rx schedule'],
  status: [
    'status',
    'availability',
    'stock status',
    'stock availability',
    'in stock',
  ],
  mrpInr: [
    'mrpinr',
    'mrp inr',
    'mrp',
    'price',
    'unit price',
    'rate',
    'max retail price',
  ],
  unit: ['unit', 'pack', 'pack size', 'pack unit', 'packaging'],
};

const PRIVATE_FIELD_TOKENS: readonly string[] = [
  'patient',
  'customer',
  'phone',
  'mobile',
  'email',
  'aadhaar',
  'aadhar',
  'address',
  'doctor',
  'prescriber',
  'prescription',
  'margin',
  'cost',
  'purchase',
  'wholesale',
  'supplier',
  'gstin',
  'pan',
  'dob',
  'age',
];

export function normalizeHeaderName(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export interface HeaderMappingResult {
  mapping: Record<PublicStockColumn, string | null>;
  droppedColumns: string[];
  privateDroppedColumns: string[];
}

export function mapCsvHeaders(headers: readonly string[]): HeaderMappingResult {
  const mapping: Record<PublicStockColumn, string | null> = {
    genericName: null,
    brandName: null,
    strength: null,
    form: null,
    schedule: null,
    status: null,
    mrpInr: null,
    unit: null,
  };

  const usedHeaders = new Set<string>();

  for (const col of PUBLIC_STOCK_COLUMNS) {
    const aliases = COLUMN_ALIASES[col];
    for (const header of headers) {
      if (usedHeaders.has(header)) continue;
      const normalized = normalizeHeaderName(header);
      if (aliases.includes(normalized)) {
        mapping[col] = header;
        usedHeaders.add(header);
        break;
      }
    }
  }

  const droppedColumns = headers.filter((h) => !usedHeaders.has(h));
  const privateDroppedColumns = droppedColumns.filter((h) => {
    const normalized = normalizeHeaderName(h);
    return PRIVATE_FIELD_TOKENS.some((token) => normalized.includes(token));
  });

  return {
    mapping,
    droppedColumns,
    privateDroppedColumns,
  };
}

function toPlainCellText(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

/**
 * Copies ONLY the 8 public stock columns from parsed CSV rows.
 * Any unmapped or private columns are discarded.
 */
export function mapCsvRowsToPublic(
  rawRows: readonly Record<string, unknown>[],
  headers: readonly string[],
): {
  headerResult: HeaderMappingResult;
  rows: StockRowInput[];
} {
  const headerResult = mapCsvHeaders(headers);
  const { mapping } = headerResult;

  const rows: StockRowInput[] = rawRows.map((raw) => ({
    genericName: mapping.genericName
      ? toPlainCellText(raw[mapping.genericName])
      : '',
    brandName: mapping.brandName ? toPlainCellText(raw[mapping.brandName]) : '',
    strength: mapping.strength ? toPlainCellText(raw[mapping.strength]) : '',
    form: mapping.form ? toPlainCellText(raw[mapping.form]) : '',
    schedule: mapping.schedule ? toPlainCellText(raw[mapping.schedule]) : '',
    status: mapping.status ? toPlainCellText(raw[mapping.status]) : '',
    mrpInr: mapping.mrpInr ? toPlainCellText(raw[mapping.mrpInr]) : '',
    unit: mapping.unit ? toPlainCellText(raw[mapping.unit]) : '',
  }));

  return { headerResult, rows };
}

/**
 * Serializes only the 8 public stock columns as CSV text.
 */
export function buildPublicCsv(rows: readonly StockRowInput[]): string {
  const publicOnly = rows.map((row) => ({
    genericName: row.genericName ?? '',
    brandName: row.brandName ?? '',
    strength: row.strength ?? '',
    form: row.form ?? '',
    schedule: row.schedule ?? '',
    status: row.status ?? '',
    mrpInr: row.mrpInr ?? '',
    unit: row.unit ?? '',
  }));

  return Papa.unparse(publicOnly, {
    columns: [...PUBLIC_STOCK_COLUMNS],
  });
}
