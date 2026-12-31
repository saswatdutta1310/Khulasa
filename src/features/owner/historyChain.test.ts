import { describe, expect, it } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import {
  GENESIS_PREVIOUS_HASH,
  chainUpdateHistory,
  verifyHistoryChain,
} from './historyChain';

describe('historyChain', () => {
  const sampleHistory = SAMPLE_BRANCHES[0].history;

  it('chains entries chronologically using sha-256 and verifies the intact chain', async () => {
    const result = await chainUpdateHistory(sampleHistory);

    expect(result.links.length).toBe(sampleHistory.length);
    expect(result.links[0].previousHash).toBe(GENESIS_PREVIOUS_HASH);
    expect(result.latestShortCode).toMatch(/^[A-F0-9]{8}$/);

    for (let i = 1; i < result.links.length; i += 1) {
      expect(result.links[i].previousHash).toBe(result.links[i - 1].hash);
    }

    const verification = await verifyHistoryChain(result.links);
    expect(verification).toEqual({
      valid: true,
      brokenAtIndex: null,
      checkedCount: result.links.length,
      latestShortCode: result.latestShortCode,
    });
  });

  it('handles empty history', async () => {
    const result = await chainUpdateHistory([]);

    expect(result.links).toEqual([]);
    expect(result.latestHash).toBeNull();
    expect(result.latestShortCode).toBeNull();

    const verification = await verifyHistoryChain(result.links);
    expect(verification).toEqual({
      valid: true,
      brokenAtIndex: null,
      checkedCount: 0,
      latestShortCode: null,
    });
  });

  it('detects an edited entry in the chain and changes the latest short code when re-chained', async () => {
    const original = await chainUpdateHistory(sampleHistory);
    const targetIndex = 1;

    const editedLinks = original.links.map((link, idx) =>
      idx === targetIndex
        ? {
            ...link,
            entry: {
              ...link.entry,
              itemsUpdated: link.entry.itemsUpdated + 1,
            },
          }
        : link,
    );

    const verification = await verifyHistoryChain(editedLinks);
    expect(verification.valid).toBe(false);
    expect(verification.brokenAtIndex).toBe(targetIndex);

    const rechained = await chainUpdateHistory(
      editedLinks.map((link) => link.entry),
    );
    expect(rechained.latestShortCode).not.toBe(original.latestShortCode);
  });

  it('detects a broken previousHash link', async () => {
    const original = await chainUpdateHistory(sampleHistory);
    const brokenLinks = original.links.map((link, idx) =>
      idx === 1 ? { ...link, previousHash: 'f'.repeat(64) } : link,
    );

    const verification = await verifyHistoryChain(brokenLinks);
    expect(verification.valid).toBe(false);
    expect(verification.brokenAtIndex).toBe(1);
  });
});
