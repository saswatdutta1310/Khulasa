import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MAX_DIMENSION = 640;

interface OwnerSetupPhotoProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function OwnerSetupPhoto({
  value,
  onChange,
  error,
}: OwnerSetupPhotoProps) {
  const { t } = useTranslation('owner');
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setLocalError(t('setup.errors.photoType'));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setLocalError(t('setup.errors.photoSize'));
      return;
    }
    setBusy(true);
    setLocalError(null);
    try {
      onChange(await fileToPhotoDataUrl(file));
    } catch {
      setLocalError(t('setup.errors.photoLoad'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{t('setup.pharmacistPhotoLabel')}</Label>
      <div className="flex flex-wrap items-start gap-3">
        {value ? (
          <img
            src={value}
            alt={t('setup.pharmacistPhotoPreviewAlt')}
            className="size-20 rounded-md border border-border object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={t('setup.pharmacistPhotoPreviewAlt')}
            className="flex size-20 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground"
          >
            <ImagePlus className="size-6" aria-hidden="true" />
          </div>
        )}
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleFile(file);
              event.target.value = '';
            }}
            disabled={busy}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="size-3.5" aria-hidden="true" />
            {busy ? t('setup.photoUploading') : t('setup.uploadPhoto')}
          </Button>
          {value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange('');
                setLocalError(null);
              }}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              {t('setup.removePhoto')}
            </Button>
          ) : null}
          <p className="text-xs text-muted-foreground">
            {t('setup.photoHint')}
          </p>
        </div>
      </div>
      {(localError ?? error) ? (
        <p role="alert" className="text-xs text-destructive">
          {localError ?? error}
        </p>
      ) : null}
    </div>
  );
}

async function fileToPhotoDataUrl(file: File): Promise<string> {
  const raw = await readAsDataURL(file);
  if (!canvasSupported()) return raw;

  const image = await loadImage(raw);
  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(image.width, image.height),
  );
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return raw;

  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL(
    file.type === 'image/png' ? 'image/png' : 'image/jpeg',
    0.85,
  );
}

function canvasSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return canvas.getContext('2d') !== null;
  } catch {
    return false;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image load failed'));
    image.src = src;
  });
}

function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Read failed'));
    reader.readAsDataURL(file);
  });
}
