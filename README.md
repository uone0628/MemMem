# 멤멤 (MemMem)

떠오른 생각을 잠금 화면 위젯 한 번, 말 한마디로 붙잡는 음성 메모 앱. Expo(React Native) 개발 빌드로 만든다. Expo Go에서는 동작하지 않는다.

## 실행

```bash
npm install
npx expo run:ios
```

`ios/`는 `app.json`과 `targets/`에서 생성되므로 커밋하지 않는다.

Expo SDK 55를 쓴다. SDK 56 이상은 Xcode 26.4 이상이 필요해서, 개발 맥의 Xcode를 올린 뒤에 SDK를 올린다.

## 검증

```bash
npm test
npm run typecheck
```
