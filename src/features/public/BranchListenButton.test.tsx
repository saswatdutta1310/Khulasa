import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_BRANCHES } from '@/data/branches';
import i18n from '@/i18n';
import { getIstDateFromDaysAgo } from '@/lib/freshness';
import { BranchListenButton } from './BranchListenButton';

interface MockUtteranceInstance {
  text: string;
  voice: SpeechSynthesisVoice | null;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

function makeVoice(
  overrides: Partial<SpeechSynthesisVoice> & {
    lang: string;
    localService: boolean;
  },
): SpeechSynthesisVoice {
  return {
    default: false,
    name: `Voice ${overrides.lang}`,
    voiceURI: `urn:${overrides.lang}`,
    ...overrides,
  };
}

describe('BranchListenButton', () => {
  const branch = SAMPLE_BRANCHES[0]!;
  const originalSpeechSynthesis = Object.getOwnPropertyDescriptor(
    window,
    'speechSynthesis',
  );
  const originalUtterance = Object.getOwnPropertyDescriptor(
    globalThis,
    'SpeechSynthesisUtterance',
  );

  let utterances: MockUtteranceInstance[];
  let listeners: Record<string, Array<() => void>>;
  let voices: SpeechSynthesisVoice[];
  let speakSpy: ReturnType<typeof vi.fn>;
  let cancelSpy: ReturnType<typeof vi.fn>;

  function installSpeechMock(initialVoices: SpeechSynthesisVoice[]) {
    voices = initialVoices;
    listeners = {};
    utterances = [];
    speakSpy = vi.fn((utterance: MockUtteranceInstance) => {
      utterance.onstart?.();
    });
    cancelSpy = vi.fn();

    class MockSpeechSynthesisUtterance implements MockUtteranceInstance {
      text: string;
      voice: SpeechSynthesisVoice | null = null;
      lang = '';
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;

      constructor(text: string) {
        this.text = text;
        utterances.push(this);
      }
    }

    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: MockSpeechSynthesisUtterance,
    });

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        getVoices: () => voices,
        speak: speakSpy,
        cancel: cancelSpy,
        addEventListener: (event: string, cb: () => void) => {
          listeners[event] ??= [];
          listeners[event].push(cb);
        },
        removeEventListener: (event: string, cb: () => void) => {
          listeners[event] = (listeners[event] ?? []).filter(
            (item) => item !== cb,
          );
        },
      },
    });
  }

  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  afterEach(() => {
    if (originalSpeechSynthesis) {
      Object.defineProperty(window, 'speechSynthesis', originalSpeechSynthesis);
    } else {
      Reflect.deleteProperty(window, 'speechSynthesis');
    }

    if (originalUtterance) {
      Object.defineProperty(
        globalThis,
        'SpeechSynthesisUtterance',
        originalUtterance,
      );
    } else {
      Reflect.deleteProperty(globalThis, 'SpeechSynthesisUtterance');
    }
  });

  it('hides the button when speechSynthesis is unavailable', () => {
    Reflect.deleteProperty(window, 'speechSynthesis');
    const { container } = render(<BranchListenButton branch={branch} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('hides the button when no voices are available', () => {
    installSpeechMock([]);
    const { container } = render(<BranchListenButton branch={branch} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('hides the button when only non-local voices exist', () => {
    installSpeechMock([
      makeVoice({ lang: 'en-IN', localService: false }),
      makeVoice({ lang: 'hi-IN', localService: false }),
    ]);

    const { container } = render(<BranchListenButton branch={branch} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('hides the button when local voices do not match the chosen language', async () => {
    installSpeechMock([makeVoice({ lang: 'en-IN', localService: true })]);
    await i18n.changeLanguage('hi');

    const { container } = render(<BranchListenButton branch={branch} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('appears after voiceschanged loads a matching local voice and never autoplays', () => {
    installSpeechMock([]);
    render(<BranchListenButton branch={branch} />);

    expect(
      screen.queryByRole('button', { name: /listen/i }),
    ).not.toBeInTheDocument();

    voices = [makeVoice({ lang: 'en-US', localService: true })];
    act(() => {
      for (const cb of listeners.voiceschanged ?? []) {
        cb();
      }
    });

    expect(screen.getByRole('button', { name: /listen/i })).toBeInTheDocument();
    expect(speakSpy).not.toHaveBeenCalled();
  });

  it('reads branch facts aloud with preferred local voice and toggles stop', async () => {
    const enFallback = makeVoice({ lang: 'en-US', localService: true });
    const enPreferred = makeVoice({ lang: 'en-IN', localService: true });
    const hiLocal = makeVoice({ lang: 'hi-IN', localService: true });
    installSpeechMock([enFallback, enPreferred, hiLocal]);

    render(<BranchListenButton branch={branch} />);

    const listenBtn = screen.getByRole('button', { name: /listen/i });
    expect(listenBtn).toHaveAttribute('aria-pressed', 'false');
    expect(speakSpy).not.toHaveBeenCalled();

    fireEvent.click(listenBtn);

    expect(speakSpy).toHaveBeenCalledTimes(1);
    const spoken = utterances[0]!;
    expect(spoken.voice).toBe(enPreferred);
    expect(spoken.text).toContain(branch.name);
    for (const license of branch.licenses) {
      expect(spoken.text).toContain(license.licenseNumber);
    }
    expect(spoken.text).toContain(branch.pharmacist.name);
    expect(spoken.text).toContain(
      getIstDateFromDaysAgo(branch.lastUpdatedDaysAgo),
    );

    const stopBtn = screen.getByRole('button', { name: /stop/i });
    expect(stopBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(stopBtn);
    expect(cancelSpy).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /listen/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await act(async () => {
      await i18n.changeLanguage('hi');
    });
    const hindiListenBtn = screen.getByRole('button', { name: /सुनें/i });
    fireEvent.click(hindiListenBtn);
    expect(utterances[1]!.voice).toBe(hiLocal);
    expect(utterances[1]!.text).toContain(branch.nameHi);
  });

  it('falls back to another local voice in the same language when regional voice is absent', () => {
    const enFallback = makeVoice({ lang: 'en-GB', localService: true });
    installSpeechMock([enFallback]);

    render(<BranchListenButton branch={branch} />);
    fireEvent.click(screen.getByRole('button', { name: /listen/i }));

    expect(utterances[0]!.voice).toBe(enFallback);
  });
});
