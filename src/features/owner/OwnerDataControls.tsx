import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  resetOwnerEdits,
  saveOwnerEdits,
  useBranches,
} from '@/hooks/useBranch';
import {
  parseAndValidatePharmacyImport,
  serializePharmacyExport,
} from './ownerDataTransfer';

export interface OwnerDataControlsProps {
  onDataChanged?: () => void;
}

export function OwnerDataControls({ onDataChanged }: OwnerDataControlsProps) {
  const { t } = useTranslation('owner');
  const branches = useBranches();
  const [selectedSlug, setSelectedSlug] = useState(
    branches[0]?.slug ?? 'gomti-hospital-pharmacy',
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedBranch =
    branches.find((b) => b.slug === selectedSlug) ?? branches[0]!;

  const handleExport = () => {
    setErrorMessage(null);
    const json = serializePharmacyExport(selectedBranch);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${selectedBranch.slug}-khulasa-data.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setStatusMessage(
      t('dataControls.exportedMessage', { name: selectedBranch.name }),
    );
  };

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const text = await file.text();
      const result = parseAndValidatePharmacyImport(text, selectedBranch.slug);
      if (!result.ok) {
        setErrorMessage(t(result.errorKey));
        return;
      }

      saveOwnerEdits(result.slug, result.edits);
      setSelectedSlug(result.slug);
      onDataChanged?.();
      const importedName = result.edits.name ?? selectedBranch.name;
      setStatusMessage(
        t('dataControls.importedMessage', { name: importedName }),
      );
    } catch {
      setErrorMessage(t('dataControls.invalidJson'));
    }
  };

  const handleConfirmReset = () => {
    resetOwnerEdits();
    setResetDialogOpen(false);
    setErrorMessage(null);
    onDataChanged?.();
    setStatusMessage(t('dataControls.resetMessage'));
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Label
            htmlFor="data-controls-branch"
            className="text-xs font-medium text-muted-foreground"
          >
            {t('dataControls.branchLabel')}
          </Label>
          <select
            id="data-controls-branch"
            value={selectedBranch.slug}
            onChange={(event) => {
              setSelectedSlug(event.target.value);
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
          >
            {branches.map((branch) => (
              <option key={branch.slug} value={branch.slug}>
                {branch.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExport}
          >
            <Download className="size-4" aria-hidden="true" />
            {t('dataControls.exportButton')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-4" aria-hidden="true" />
            {t('dataControls.importButton')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setResetDialogOpen(true)}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            {t('dataControls.resetButton')}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label={t('dataControls.importInputLabel')}
            className="sr-only"
            onChange={(event) => {
              void handleImportFile(event);
            }}
          />
        </div>
      </div>

      {statusMessage ? (
        <p
          role="status"
          className="mt-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-foreground"
        >
          {statusMessage}
        </p>
      ) : null}

      {errorMessage ? (
        <p
          role="alert"
          className="mt-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          {errorMessage}
        </p>
      ) : null}

      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('dataControls.resetDialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('dataControls.resetDialogBody')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetDialogOpen(false)}
            >
              {t('dataControls.resetCancel')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmReset}
            >
              {t('dataControls.resetConfirm')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
