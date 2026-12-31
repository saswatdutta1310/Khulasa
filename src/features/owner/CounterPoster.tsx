import { QRCodeSVG } from 'qrcode.react';
import { Clock, FileCheck2, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Branch } from '@/lib/types';
import { ownerTranslations } from '@/i18n/owner';
import './poster.css';

export type PaperSize = 'a4' | 'a5';

export interface CounterPosterProps {
  branch: Branch;
  branchUrl: string;
  paperSize?: PaperSize;
}

export function CounterPoster({
  branch,
  branchUrl,
  paperSize = 'a4',
}: CounterPosterProps) {
  const en = ownerTranslations.en.poster;
  const hi = ownerTranslations.hi.poster;
  const isA5 = paperSize === 'a5';

  const licenseSummary = branch.licenses
    .map((lic) => `${lic.formType}: ${lic.licenseNumber}`)
    .join(' · ');

  return (
    <article
      aria-label={`${branch.name} counter poster`}
      data-paper-size={paperSize}
      className={
        isA5
          ? 'poster-print-root mx-auto flex w-full max-w-[148mm] flex-col justify-between rounded-xl border-2 border-[#164234] bg-[#faf7f0] p-5 text-[#13251e] shadow-sm'
          : 'poster-print-root mx-auto flex w-full max-w-[210mm] flex-col justify-between rounded-xl border-2 border-[#164234] bg-[#faf7f0] p-8 text-[#13251e] shadow-sm'
      }
    >
      {/* Header */}
      <header className="border-b-2 border-[#164234]/20 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[#164234] text-lg font-bold text-[#faf7f0]">
              ख
            </span>
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#164234] uppercase">
                Khulasa · खुलासा
              </p>
              <p className="text-xs text-[#455c53]">
                {en.disclosureHeading} / {hi.disclosureHeading}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              className="border-[#164234]/30 bg-white text-[#164234]"
            >
              {branch.type === 'hospital'
                ? `${en.hospitalLabel} / ${hi.hospitalLabel}`
                : `${en.retailLabel} / ${hi.retailLabel}`}
            </Badge>
            {branch.hasPTR && (
              <Badge className="bg-[#164234] text-[#faf7f0]">
                {en.ptrBadge}
              </Badge>
            )}
            {branch.hasPTC && (
              <Badge className="bg-[#164234] text-[#faf7f0]">
                {en.ptcBadge}
              </Badge>
            )}
          </div>
        </div>

        <div className="mt-4">
          <h2 className="text-2xl font-bold tracking-tight text-[#13251e]">
            {branch.name}
          </h2>
          <p className="mt-0.5 text-lg font-semibold text-[#164234]">
            {branch.nameHi}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#3b5249]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-[#164234]" />
            {branch.address}, {branch.district}, UP {branch.pincode}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="size-3.5 shrink-0 text-[#164234]" />
            {branch.phone}
          </span>
        </div>
      </header>

      {/* QR Code Centerpiece */}
      <div
        className={
          isA5
            ? 'my-4 flex flex-col items-center text-center'
            : 'my-6 flex flex-col items-center text-center'
        }
      >
        <div
          data-testid="poster-qr-frame"
          className={
            isA5
              ? 'rounded-xl border-2 border-[#164234]/25 bg-white p-3.5 shadow-xs'
              : 'rounded-2xl border-2 border-[#164234]/25 bg-white p-5 shadow-xs'
          }
        >
          <QRCodeSVG
            value={branchUrl}
            size={isA5 ? 176 : 232}
            bgColor="#ffffff"
            fgColor="#111111"
            level="M"
            title={branchUrl}
          />
        </div>

        <p className="mt-4 max-w-md text-sm font-semibold text-[#13251e]">
          {en.scanPrompt}
        </p>
        <p className="mt-1 max-w-md text-sm font-medium text-[#164234]">
          {hi.scanPrompt}
        </p>

        <div className="mt-4 w-full max-w-lg rounded-lg border border-[#164234]/20 bg-white px-4 py-2.5">
          <p className="text-[11px] font-medium tracking-wide text-[#455c53] uppercase">
            {en.urlLabel} / {hi.urlLabel}
          </p>
          <p
            data-testid="poster-branch-url"
            className="mt-0.5 font-mono text-sm font-semibold break-all text-[#13251e]"
          >
            {branchUrl}
          </p>
        </div>
      </div>

      {/* Disclosure Summary Footer */}
      <footer className="border-t-2 border-[#164234]/20 pt-4">
        <div className="grid gap-3 text-xs text-[#2b3f37] sm:grid-cols-3">
          <div className="flex items-start gap-2">
            <FileCheck2 className="mt-0.5 size-4 shrink-0 text-[#164234]" />
            <div>
              <p className="font-semibold text-[#13251e]">
                {en.licensesLabel} / {hi.licensesLabel}
              </p>
              <p className="mt-0.5 break-words">{licenseSummary}</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#164234]" />
            <div>
              <p className="font-semibold text-[#13251e]">
                {en.pharmacistLabel} / {hi.pharmacistLabel}
              </p>
              <p className="mt-0.5">
                {branch.pharmacist.name} ({branch.pharmacist.registrationNumber}
                )
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 size-4 shrink-0 text-[#164234]" />
            <div>
              <p className="font-semibold text-[#13251e]">
                {en.hoursLabel} / {hi.hoursLabel}
              </p>
              <p className="mt-0.5">
                {branch.is24Hours
                  ? `${en.hours24} / ${hi.hours24}`
                  : `${en.hoursScheduled} / ${hi.hoursScheduled}`}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#164234]/15 pt-3 text-[11px] text-[#455c53]">
          <span>
            {en.disclaimer} {hi.disclaimer}
          </span>
          <span className="font-semibold text-[#164234]">
            {en.sampleNotice} / {hi.sampleNotice}
          </span>
        </div>
      </footer>
    </article>
  );
}
