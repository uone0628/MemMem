export const SILENCE_MS = 7_000;
export const MAX_MS = 180_000;
const FINISH_TIMEOUT_MS = 1_500;
const MIN_RESTART_GAP_MS = 1_000;

export interface SpeechEngine {
  start(): void;
  stop(): void;
  abort(): void;
}

export interface Transcript {
  committed: string;
  interim: string;
}

export interface SessionResult {
  text: string;
  errorCode: string | null;
}

// 이어서 듣기로 처리할 수 있는 오류. 7초가 지나기 전에 인식기가 먼저 끝내도 다시 시작한다.
const SOFT_ERRORS = new Set(['no-speech', 'speech-timeout', 'aborted']);

function join(a: string, b: string) {
  return a && b ? `${a} ${b}` : a || b;
}

// 인식기가 멈춤 뒤 문장을 새로 시작하면서 앞 내용을 버리는 경우가 있다.
// 앞부분이 다르고 길이가 크게 줄었으면 이전 중간 결과를 확정해 잃지 않게 한다.
function isNewSegment(prev: string, next: string) {
  return prev.length > 0 && next.length < prev.length / 2 && !prev.startsWith(next.slice(0, 2));
}

export function fullText({ committed, interim }: Transcript) {
  return join(committed, interim).trim();
}

export class RecordingSession {
  private transcript: Transcript = { committed: '', interim: '' };
  private silenceTimer?: ReturnType<typeof setTimeout>;
  private maxTimer?: ReturnType<typeof setTimeout>;
  private finishTimer?: ReturnType<typeof setTimeout>;
  private lastStartAt = 0;
  private finishing = false;
  private closed = false;

  constructor(
    private engine: SpeechEngine,
    private onTranscript: (transcript: Transcript) => void,
    private onDone: (result: SessionResult) => void,
  ) {}

  begin() {
    this.startEngine();
    this.armSilence();
    this.maxTimer = setTimeout(() => this.finish(), MAX_MS);
  }

  // 완료 버튼, 무음 7초, 최대 3분이 모두 이 길로 끝난다.
  finish() {
    if (this.closed || this.finishing) return;
    this.finishing = true;
    this.clearTimers();
    this.engine.stop();
    this.finishTimer = setTimeout(() => this.close(null), FINISH_TIMEOUT_MS);
  }

  cancel() {
    if (this.closed) return;
    this.closed = true;
    this.clearTimers();
    this.engine.abort();
  }

  handleResult(rawText: string, isFinal: boolean) {
    if (this.closed) return;
    const text = rawText.trim();
    if (text) this.armSilence();
    const { committed, interim } = this.transcript;
    if (isFinal) {
      if (text) this.commitFinal(text, committed, interim);
    } else if (text) {
      const next = isNewSegment(interim, text)
        ? { committed: join(committed, interim), interim: text }
        : { committed, interim: text };
      this.transcript = next;
    }
    this.onTranscript(this.transcript);
  }

  handleError(code: string) {
    if (this.closed || SOFT_ERRORS.has(code)) return;
    this.close(code);
  }

  handleEnd() {
    if (this.closed) return;
    if (this.finishing) {
      this.close(null);
      return;
    }
    // 내가 끝내지 않았는데 인식기가 멈췄다(무음 감지, 서버 인식 1분 제한 등). 이어서 듣는다.
    if (Date.now() - this.lastStartAt < MIN_RESTART_GAP_MS) {
      this.close(null);
      return;
    }
    this.commitInterim();
    this.startEngine();
  }

  private commitFinal(text: string, committed: string, interim: string) {
    if (!interim && committed.endsWith(text)) return; // 끝날 때 마지막 구간을 다시 보내는 경우
    this.transcript = {
      committed: committed && text.startsWith(committed) ? text : join(committed, text),
      interim: '',
    };
  }

  private commitInterim() {
    const { committed, interim } = this.transcript;
    this.transcript = { committed: join(committed, interim), interim: '' };
  }

  private startEngine() {
    this.lastStartAt = Date.now();
    this.engine.start();
  }

  private armSilence() {
    if (this.finishing) return;
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    this.silenceTimer = setTimeout(() => this.finish(), SILENCE_MS);
  }

  private clearTimers() {
    if (this.silenceTimer) clearTimeout(this.silenceTimer);
    if (this.maxTimer) clearTimeout(this.maxTimer);
    if (this.finishTimer) clearTimeout(this.finishTimer);
  }

  private close(errorCode: string | null) {
    if (this.closed) return;
    this.closed = true;
    this.clearTimers();
    if (errorCode) this.engine.abort();
    this.onDone({ text: fullText(this.transcript), errorCode });
  }
}
