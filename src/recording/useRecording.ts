import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from 'expo-speech-recognition';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { RecordingSession, type SessionResult, type SpeechEngine, type Transcript } from './session';

export type RecordingStatus = 'preparing' | 'listening' | 'finishing' | 'denied';

const BAR_COUNT = 18;
const QUIET_BARS = Array<number>(BAR_COUNT).fill(0);

// 기기 안 인식이 한 번 실패하면(한국어 모델 미설치 등) 앱을 끌 때까지 서버 인식을 쓴다.
let useOnDeviceRecognition = true;

const engine: SpeechEngine = {
  start() {
    ExpoSpeechRecognitionModule.start({
      lang: 'ko-KR',
      interimResults: true,
      continuous: true,
      maxAlternatives: 1,
      addsPunctuation: true,
      // 지원하면 기기 안에서 인식한다(개인정보·오프라인). 네이티브 쪽이 ko-KR 미지원 기기에서는 무시한다.
      requiresOnDeviceRecognition: useOnDeviceRecognition,
      iosTaskHint: 'dictation',
      volumeChangeEventOptions: { enabled: true, intervalMillis: 120 },
    });
  },
  stop: () => ExpoSpeechRecognitionModule.stop(),
  abort: () => ExpoSpeechRecognitionModule.abort(),
  fallback() {
    if (!useOnDeviceRecognition) return false;
    useOnDeviceRecognition = false;
    return true;
  },
};

export function useRecording(onDone: (result: SessionResult) => void) {
  const [status, setStatus] = useState<RecordingStatus>('preparing');
  const [transcript, setTranscript] = useState<Transcript>({ committed: '', interim: '' });
  const [elapsed, setElapsed] = useState(0);
  const [bars, setBars] = useState(QUIET_BARS);

  const session = useRef<RecordingSession | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    let unmounted = false;
    (async () => {
      const current = await ExpoSpeechRecognitionModule.getPermissionsAsync();
      const permission = current.granted
        ? current
        : await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (unmounted) return;
      if (!permission.granted) {
        setStatus('denied');
        return;
      }
      session.current = new RecordingSession(engine, setTranscript, (result) =>
        onDoneRef.current(result),
      );
      session.current.begin();
      setStatus('listening');
    })();
    return () => {
      unmounted = true;
      session.current?.cancel();
    };
  }, []);

  useEffect(() => {
    if (status !== 'listening') return;
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Date.now() - startedAt), 250);
    return () => clearInterval(timer);
  }, [status]);

  // 백그라운드로 가면 iOS가 마이크를 끊고 앱도 곧 멈추므로 그때까지 말한 내용을 바로 저장한다.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') session.current?.flush();
    });
    return () => subscription.remove();
  }, []);

  useSpeechRecognitionEvent('result', (event) => {
    session.current?.handleResult(event.results[0]?.transcript ?? '', event.isFinal);
  });
  useSpeechRecognitionEvent('error', (event) => session.current?.handleError(event.error));
  useSpeechRecognitionEvent('end', () => session.current?.handleEnd());
  useSpeechRecognitionEvent('volumechange', (event) => {
    // 값은 -2~10. 막대 높이용으로 0~1로 바꾼다.
    const level = Math.max(0, Math.min(1, (event.value + 2) / 12));
    setBars((prev) => [...prev.slice(1), level]);
  });

  const finish = useCallback(() => {
    setStatus('finishing');
    session.current?.finish();
  }, []);

  const cancel = useCallback(() => {
    session.current?.cancel();
  }, []);

  return { status, transcript, elapsed, bars, finish, cancel };
}
