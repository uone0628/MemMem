import { fullText, MAX_MS, RecordingSession, SILENCE_MS, type SessionResult } from '../session';

function setup() {
  const engine = { start: jest.fn(), stop: jest.fn(), abort: jest.fn() };
  const done: SessionResult[] = [];
  let latest = '';
  const session = new RecordingSession(
    engine,
    (t) => (latest = fullText(t)),
    (r) => done.push(r),
  );
  session.begin();
  return { engine, done, session, text: () => latest };
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('RecordingSession', () => {
  it('stops and saves after 7 seconds of silence, not earlier', () => {
    const { engine, session, done } = setup();
    session.handleResult('내일 치과', false);
    jest.advanceTimersByTime(SILENCE_MS - 1);
    expect(engine.stop).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(engine.stop).toHaveBeenCalledTimes(1);
    session.handleEnd();
    expect(done).toEqual([{ text: '내일 치과', errorCode: null }]);
  });

  it('each new word restarts the silence countdown', () => {
    const { engine, session } = setup();
    jest.advanceTimersByTime(SILENCE_MS - 1000);
    session.handleResult('내일', false);
    jest.advanceTimersByTime(SILENCE_MS - 1000);
    session.handleResult('내일 치과', false);
    jest.advanceTimersByTime(SILENCE_MS - 1);
    expect(engine.stop).not.toHaveBeenCalled();
  });

  it('stops at the 3 minute limit even while speaking', () => {
    const { engine, session } = setup();
    for (let t = 0; t < MAX_MS; t += 5000) {
      session.handleResult(`말 ${t}`, false);
      jest.advanceTimersByTime(5000);
    }
    expect(engine.stop).toHaveBeenCalledTimes(1);
  });

  it('appends iOS 18 final segments that arrive during one session', () => {
    const { session, text } = setup();
    session.handleResult('치과 예약', false);
    session.handleResult('치과 예약 전화', true);
    session.handleResult(' 은행', false);
    expect(text()).toBe('치과 예약 전화 은행');
    session.handleResult(' 은행 가기', true);
    expect(text()).toBe('치과 예약 전화 은행 가기');
  });

  it('ignores an empty or repeated final result at the end', () => {
    const { session, text } = setup();
    session.handleResult('우유 사기', true);
    session.handleResult('', true);
    session.handleResult('우유 사기', true);
    expect(text()).toBe('우유 사기');
  });

  it('replaces committed text when a final result repeats the whole transcript', () => {
    const { session, text } = setup();
    session.handleResult('앞부분', true);
    session.handleResult('앞부분 뒷부분', true);
    expect(text()).toBe('앞부분 뒷부분');
  });

  it('keeps earlier words when the recognizer restarts a transcript without a final', () => {
    const { session, text } = setup();
    session.handleResult('오늘 저녁에 친구랑 약속이 있어서', false);
    session.handleResult('내일', false);
    expect(text()).toBe('오늘 저녁에 친구랑 약속이 있어서 내일');
  });

  it('does not treat a recognizer correction as a new segment', () => {
    const { session, text } = setup();
    session.handleResult('내일 치과 예약', false);
    session.handleResult('내일 치과 예약 전화', false);
    session.handleResult('내일 치과에 전화', false);
    expect(text()).toBe('내일 치과에 전화');
  });

  it('keeps listening when the recognizer gives up before 7 seconds', () => {
    const { engine, session, done } = setup();
    jest.advanceTimersByTime(3000);
    session.handleError('no-speech');
    session.handleEnd();
    expect(engine.start).toHaveBeenCalledTimes(2);
    expect(done).toEqual([]);
    jest.advanceTimersByTime(4000);
    expect(engine.stop).toHaveBeenCalledTimes(1);
  });

  it('keeps text across a recognizer restart', () => {
    const { session, text } = setup();
    jest.advanceTimersByTime(3000);
    session.handleResult('첫 문장', false);
    session.handleEnd();
    session.handleResult('둘째', false);
    expect(text()).toBe('첫 문장 둘째');
  });

  it('does not loop when the recognizer ends right after starting', () => {
    const { engine, session, done } = setup();
    session.handleEnd();
    expect(engine.start).toHaveBeenCalledTimes(1);
    expect(done).toEqual([{ text: '', errorCode: null }]);
  });

  it('saves what it has on a hard error', () => {
    const { session, done, engine } = setup();
    session.handleResult('네트워크 끊기기 전', false);
    session.handleError('network');
    expect(engine.abort).toHaveBeenCalled();
    expect(done).toEqual([{ text: '네트워크 끊기기 전', errorCode: 'network' }]);
  });

  it('falls back to server recognition when on-device recognition fails', () => {
    const { session, done, engine } = setup();
    const fallback = jest.fn().mockReturnValueOnce(true).mockReturnValue(false);
    (engine as { fallback?: () => boolean }).fallback = fallback;
    session.handleError('service-not-allowed');
    session.handleEnd();
    expect(engine.start).toHaveBeenCalledTimes(2);
    expect(done).toEqual([]);
    session.handleError('service-not-allowed');
    expect(done).toEqual([{ text: '', errorCode: 'service-not-allowed' }]);
  });

  it('does not fall back on a permission error', () => {
    const { session, done, engine } = setup();
    const fallback = jest.fn().mockReturnValue(true);
    (engine as { fallback?: () => boolean }).fallback = fallback;
    session.handleError('not-allowed');
    expect(fallback).not.toHaveBeenCalled();
    expect(done).toEqual([{ text: '', errorCode: 'not-allowed' }]);
  });

  it('flush saves immediately when the app goes to the background', () => {
    const { session, done, engine } = setup();
    session.handleResult('백그라운드 전 내용', false);
    session.flush();
    expect(engine.abort).toHaveBeenCalled();
    expect(done).toEqual([{ text: '백그라운드 전 내용', errorCode: null }]);
  });

  it('finishes even if the recognizer never reports the end', () => {
    const { session, done } = setup();
    session.handleResult('메모', false);
    session.finish();
    jest.advanceTimersByTime(1500);
    expect(done).toEqual([{ text: '메모', errorCode: null }]);
  });

  it('cancel drops everything', () => {
    const { session, engine, done } = setup();
    session.handleResult('취소할 내용', false);
    session.cancel();
    expect(engine.abort).toHaveBeenCalled();
    jest.advanceTimersByTime(MAX_MS);
    session.handleEnd();
    expect(done).toEqual([]);
  });
});
