import { classify, makeTitle } from '../organize';

describe('makeTitle', () => {
  it('uses the first sentence', () => {
    expect(makeTitle('내일 치과 예약하기. 그리고 은행 가기')).toBe('내일 치과 예약하기');
    expect(makeTitle('이거 괜찮을까? 다시 보자')).toBe('이거 괜찮을까');
    expect(makeTitle('첫 줄\n둘째 줄')).toBe('첫 줄');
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

describe('classify', () => {
  it.each([
    ['우유랑 계란 사야 함', 'shopping'],
    ['퇴근길에 마트 들르기', 'shopping'],
    ['내일 오전에 치과 예약 전화하기', 'todo'],
    ['금요일까지 보고서 제출', 'todo'],
    ['동네 빵집 지도 서비스 어떨까', 'idea'],
    ['회의 때 나온 이름 후보', 'note'],
  ])('%s → %s', (body, category) => {
    expect(classify(body)).toBe(category);
  });

  it('prefers the earlier category when several match', () => {
    expect(classify('내일 마트에서 우유 사기')).toBe('shopping');
  });
});
