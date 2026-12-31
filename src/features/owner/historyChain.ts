import type { UpdateHistoryEntry } from '@/lib/types';

export const GENESIS_PREVIOUS_HASH = '0'.repeat(64);
export const SHORT_CODE_LENGTH = 8;

export interface ChainedHistoryEntry {
  entry: UpdateHistoryEntry;
  previousHash: string;
  hash: string;
  shortCode: string;
}

export interface HistoryChainResult {
  links: ChainedHistoryEntry[];
  latestHash: string | null;
  latestShortCode: string | null;
}

export interface HistoryVerificationResult {
  valid: boolean;
  brokenAtIndex: number | null;
  checkedCount: number;
  latestShortCode: string | null;
}

export function sortHistoryChronologically(
  entries: readonly UpdateHistoryEntry[],
): UpdateHistoryEntry[] {
  return [...entries].sort(
    (a, b) => b.daysAgo - a.daysAgo || a.id.localeCompare(b.id),
  );
}

export function canonicalizeHistoryEntry(
  entry: UpdateHistoryEntry,
  previousHash: string,
): string {
  return JSON.stringify({
    branchSlug: entry.branchSlug,
    category: entry.category,
    daysAgo: entry.daysAgo,
    id: entry.id,
    itemsUpdated: entry.itemsUpdated,
    previousHash,
    summary: entry.summary,
    summaryHi: entry.summaryHi,
    updatedBy: entry.updatedBy,
  });
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function formatShortHistoryCode(hash: string): string {
  return hash.slice(0, SHORT_CODE_LENGTH).toUpperCase();
}

export async function chainUpdateHistory(
  entries: readonly UpdateHistoryEntry[],
): Promise<HistoryChainResult> {
  const ordered = sortHistoryChronologically(entries);
  const links: ChainedHistoryEntry[] = [];
  let previousHash = GENESIS_PREVIOUS_HASH;

  for (const entry of ordered) {
    const canonical = canonicalizeHistoryEntry(entry, previousHash);
    const hash = await sha256Hex(canonical);
    links.push({
      entry,
      previousHash,
      hash,
      shortCode: formatShortHistoryCode(hash),
    });
    previousHash = hash;
  }

  const latest = links.at(-1) ?? null;

  return {
    links,
    latestHash: latest?.hash ?? null,
    latestShortCode: latest?.shortCode ?? null,
  };
}

export async function verifyHistoryChain(
  links: readonly ChainedHistoryEntry[],
): Promise<HistoryVerificationResult> {
  let expectedPreviousHash = GENESIS_PREVIOUS_HASH;

  for (let i = 0; i < links.length; i += 1) {
    const link = links[i];
    if (link.previousHash !== expectedPreviousHash) {
      return {
        valid: false,
        brokenAtIndex: i,
        checkedCount: links.length,
        latestShortCode: links.at(-1)?.shortCode ?? null,
      };
    }

    const expectedHash = await sha256Hex(
      canonicalizeHistoryEntry(link.entry, expectedPreviousHash),
    );
    if (link.hash !== expectedHash) {
      return {
        valid: false,
        brokenAtIndex: i,
        checkedCount: links.length,
        latestShortCode: links.at(-1)?.shortCode ?? null,
      };
    }

    expectedPreviousHash = expectedHash;
  }

  return {
    valid: true,
    brokenAtIndex: null,
    checkedCount: links.length,
    latestShortCode: links.at(-1)?.shortCode ?? null,
  };
}
