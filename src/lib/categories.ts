export type Category = 'idea' | 'todo' | 'shopping' | 'note';

export const CATEGORIES: Category[] = ['idea', 'todo', 'shopping', 'note'];

export const CATEGORY_LABEL: Record<Category, string> = {
  idea: '아이디어',
  todo: '할 일',
  shopping: '장보기',
  note: '메모',
};

export const CATEGORY_COLOR: Record<Category, string> = {
  idea: '#b8892c',
  todo: '#4b6a9b',
  shopping: '#5d8566',
  note: '#9a9ca3',
};

// 자동 분류 키워드. 위에서부터 먼저 맞는 분류를 쓰고, 없으면 메모가 된다.
// 키워드를 늘릴 때는 이 목록만 고치면 된다. 부분 일치로 찾으므로 다른 단어에 쉽게 섞이는
// 짧은 말(사과, 쌀)은 넣지 않는다.
export const CATEGORY_KEYWORDS: { category: Category; keywords: string[] }[] = [
  {
    category: 'shopping',
    keywords: [
      '사야', '사기', '살 것', '살것', '장보기', '장 보기', '장봐', '마트', '편의점',
      '우유', '계란', '달걀', '휴지', '두부', '양파', '대파', '라면', '세제',
      '샴푸', '치약', '키친타월', '물티슈', '쓰레기봉투', '생수', '과일',
    ],
  },
  {
    category: 'todo',
    keywords: [
      '해야', '하기', '까지', '잊지 말고', '잊지말고', '예약', '전화', '내일', '오늘', '제출',
    ],
  },
  {
    category: 'idea',
    keywords: ['아이디어', '만들면', '어떨까', '해보면', '해 보면', '기획', '서비스', '앱'],
  },
];
