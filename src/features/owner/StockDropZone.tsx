import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { FileSpreadsheet, ShieldCheck, Upload, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const SAMPLE_DEMO_CSV = [
  'Generic Name,Brand,Strength,Dosage Form,Schedule,Availability,MRP (INR),Pack Size,Patient Name,Phone,Cost Price',
  'Paracetamol,SampleDol 500,500 mg,Tablet,OTC,in_stock,18,strip of 15,Sample Patient R. Kumar,9800000001,11',
  'Metformin,SampleFormin 500,500 mg,Tablet,H,low_stock,42,strip of 20,Sample Patient S. Devi,9800000002,28',
  ',SampleMissing 250,250 mg,Capsule,H1,in_stock,95,strip of 10,,,',
  'Amoxicillin,SampleMox 500,500 mg,Capsule,H2,available,-15,strip of 10,,,',
  '<script>alert(1)</script>Cetirizine,SampleCet 10,10 mg,Tablet,OTC,out_of_stock,20,strip of 10,,,',
].join('\n');

export interface StockDropZoneProps {
  fileName: string | null;
  onCsvLoaded: (csvText: string, fileName: string) => void;
  onClear: () => void;
}

export function StockDropZone({
  fileName,
  onCsvLoaded,
  onClear,
}: StockDropZoneProps) {
  const { t } = useTranslation('owner');
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const readFile = async (file: File) => {
    const text = await file.text();
    onCsvLoaded(text, file.name);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void readFile(file);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void readFile(file);
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-lg border border-border bg-secondary/60 px-3.5 py-2.5 text-xs text-secondary-foreground"
      >
        <ShieldCheck
          className="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span>{t('console.browserOnlyNotice')}</span>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-dragging={isDragging ? 'true' : 'false'}
        className={cn(
          'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
          isDragging
            ? 'border-primary bg-accent/40'
            : 'border-border bg-card hover:border-primary/60',
        )}
      >
        <Upload
          className="mb-3 size-8 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold text-foreground">
          {t('console.dropZoneTitle')}
        </p>
        <p className="mt-1 max-w-md text-xs text-muted-foreground">
          {t('console.dropZoneHint')}
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          aria-label={t('console.chooseFile')}
          className="sr-only"
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            <FileSpreadsheet className="size-4" aria-hidden="true" />
            {t('console.chooseFile')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              onCsvLoaded(SAMPLE_DEMO_CSV, 'sample-stock-demo.csv')
            }
          >
            {t('console.loadSampleCsv')}
          </Button>
          {fileName && (
            <Button type="button" size="sm" variant="ghost" onClick={onClear}>
              <X className="size-4" aria-hidden="true" />
              {t('console.clearFile')}
            </Button>
          )}
        </div>

        {fileName && (
          <p className="mt-3 text-xs font-medium text-primary">
            {t('console.fileLoaded', { name: fileName })}
          </p>
        )}
      </div>
    </div>
  );
}
