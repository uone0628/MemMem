import { classify, makeTitle, previewBody } from '../organize';

describe('makeTitle', () => {
  it('uses the first sentence', () => {
    expect(makeTitle('내일 치과 예약하기. 그리고 은행 가기')).toBe('내일 치과 예약하기');
    expect(makeTitle('이거 괜찮을까? 다시 보자')).toBe('이거 괜찮을까');
    expect(makeTitle('첫 줄\n둘째 줄')).toBe('첫 줄');
    expect(makeTitle('... 말줄임으로 시작')).toBe('말줄임으로 시작');
  });

  it('cuts at 20 characters with an ellipsis', () => {
    expect(makeTitle('가나다라마바사아자차카타파하가나다라마바사아')).toBe(
      '가나다라마바사아자차카타파하가나다라마바…',
    );
    expect(makeTitle('가나다라마바사아자차카타파하가나다라마바')).toBe(
      '가나다라마바사아자차카타파하가나다라마바',
    );
  });
});

describe('previewBody', () => {
  it('drops the sentence used as the title', () => {
    expect(previewBody('우유 사기', '우유 사기. 휴지도 떨어졌음')).toBe('휴지도 떨어졌음');
    expect(previewBody('우유 사기', '우유 사기')).toBe('');
  });

  it('keeps the whole body when the title was edited or cut', () => {
    expect(previewBody('장보기', '우유 사기')).toBe('우유 사기');
    expect(previewBody('아주 긴 제목…', '아주 긴 제목이 잘렸다')).toBe('아주 긴 제목이 잘렸다');
  });
});

describe('classify', () => {
  it.each([
    ['우유랑 계란 사야 함', 'shopping'],
    ['퇴근길에 마트 들르기', 'shopping'],
    ['내일 오전에 치과 예약 전화하기', 'todo'],
    ['금요일까지 보고서 제출', 'todo'],
    ['동네 빵집 지도 서비스 어떨까', 'idea'],
    ['회의 때 나온 이름 후보', 'note'],
    ['팀장님께 사과 드렸다', 'note'],
    ['날씨가 쌀쌀하다', 'note'],
  ])('%s → %s', (body, category) => {
    expect(classify(body)).toBe(category);
  });

  it('prefers the earlier category when several match', () => {
    expect(classify('내일 마트에서 우유 사기')).toBe('shopping');
  });
});
