const { withAppBuildGradle } = require('expo/config-plugins');

// Google Play 업로드용 서명. 키 파일 경로와 비밀번호는 저장소가 아니라 ~/.gradle/gradle.properties의
// MEMEM_UPLOAD_* 값에서 읽는다. 값이 없으면 기존처럼 디버그 키로 서명한다(직접 설치용 APK).
const MARKER = '// withReleaseSigning';

module.exports = (config) =>
  withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes(MARKER)) return cfg;
    gradle = gradle.replace(
      /signingConfigs \{\n/,
      `signingConfigs {
        ${MARKER}
        if (findProperty('MEMEM_UPLOAD_STORE_FILE')) {
            release {
                storeFile file(findProperty('MEMEM_UPLOAD_STORE_FILE'))
                storePassword findProperty('MEMEM_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('MEMEM_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('MEMEM_UPLOAD_KEY_PASSWORD')
            }
        }
`,
    );
    gradle = gradle.replace(
      /(release \{\n(?:\s*\/\/.*\n)*)\s*signingConfig signingConfigs\.debug/,
      `$1            signingConfig findProperty('MEMEM_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`,
    );
    cfg.modResults.contents = gradle;
    return cfg;
  });
