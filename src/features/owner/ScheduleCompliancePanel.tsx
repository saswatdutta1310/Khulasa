import { useState } from 'react';
import { ClipboardCheck, Lock, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  SAMPLE_H1_REGISTER_ENTRIES,
  SAMPLE_SCHEDULE_X_CHECKLIST,
} from '@/features/owner/consoleOverviewData';

export interface ScheduleCompliancePanelProps {
  branchSlug: string;
}

export function ScheduleCompliancePanel({
  branchSlug,
}: ScheduleCompliancePanelProps) {
  const { t, i18n } = useTranslation('owner');
  const isHindi = i18n.language === 'hi';
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());

  const h1Entries = SAMPLE_H1_REGISTER_ENTRIES[branchSlug] ?? [];

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      aria-label={t('console.complianceHeading')}
      className="grid gap-4 lg:grid-cols-2"
    >
      {/* Schedule H1 Register Preview */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <ShieldAlert className="size-4 text-primary" aria-hidden="true" />
            {t('console.h1RegisterHeading')}
          </h2>
          <Badge variant="outline" className="gap-1 text-xs">
            <Lock className="size-3" aria-hidden="true" />
            {t('console.h1PrivacyBadge')}
          </Badge>
        </div>

        <p className="text-xs text-muted-foreground">
          {t('console.h1RegisterSubtitle')}
        </p>

        {h1Entries.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {t('console.h1NoEntries')}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('console.h1DateCol')}</TableHead>
                <TableHead>{t('console.h1MedicineCol')}</TableHead>
                <TableHead>{t('console.h1QtyCol')}</TableHead>
                <TableHead>{t('console.h1PatientCol')}</TableHead>
                <TableHead>{t('console.h1PrescriberCol')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {h1Entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-mono text-xs tabular-nums">
                    {entry.date}
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {entry.medicine}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {entry.quantity}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground italic">
                    {t('console.hiddenInDemo')}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground italic">
                    {t('console.hiddenInDemo')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Schedule X Checklist */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <ClipboardCheck
              className="size-4 text-primary"
              aria-hidden="true"
            />
            {t('console.scheduleXHeading')}
          </h2>
          <Badge
            variant={
              checkedIds.size === SAMPLE_SCHEDULE_X_CHECKLIST.length
                ? 'default'
                : 'secondary'
            }
            className="tabular-nums"
          >
            {t('console.scheduleXProgress', {
              checked: checkedIds.size,
              total: SAMPLE_SCHEDULE_X_CHECKLIST.length,
            })}
          </Badge>
        </div>

        <p className="text-xs text-muted-foreground">
          {t('console.scheduleXSubtitle')}
        </p>

        <ul className="space-y-2">
          {SAMPLE_SCHEDULE_X_CHECKLIST.map((item) => {
            const labelText = isHindi ? item.labelHi : item.label;
            return (
              <li
                key={item.id}
                className="rounded-lg border border-border/80 bg-background px-3 py-2"
              >
                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-foreground">
                  <Checkbox
                    checked={checkedIds.has(item.id)}
                    onCheckedChange={() => toggleItem(item.id)}
                    aria-label={labelText}
                  />
                  <span>{labelText}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
