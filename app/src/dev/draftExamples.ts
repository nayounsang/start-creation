import { draftSchema } from '../server/idea.js';

const book = {
    name: '책갈피', keywords: ['독서', '모임', '추천', '투표'], purpose: 'public', form: 'web', needs_server: true, providers: ['kakao', 'google'],
    description: '흩어진 책 추천을 한곳에 모아, 다음 모임에서 읽을 책을 투표로 정해요.',
    audience: '32세 · 직장인 겸 독서 모임 운영자', problem: '채팅방에 추천이 올라올 때마다 책 제목을 옮겨 적고, 이모티콘으로 받은 표를 일일이 세고 있어요.',
    persona: { name: '김하늘', story: '퇴근 후 동료들과 시작한 독서 모임이 벌써 3년째예요. 매달 마지막 금요일이면 열 명이 모여 다음에 읽을 책을 골라요.',
      avatar: { age: 'adult', hair: 'bun', face: 'oval', glasses: true } },
    alternatives: [
      { name: '카카오톡 투표', description: '채팅방에서 바로 투표할 수 있지만, 추천 이유는 대화에서 다시 찾아야 해요.' },
      { name: '구글 설문지', description: '응답을 모으기 편하지만, 매달 새 후보를 질문에 옮겨 적어야 해요.' },
    ],
    form_reason: '채팅방에 링크를 보내면 멤버들이 앱을 설치하지 않고 휴대폰이나 컴퓨터에서 바로 투표할 수 있어요.',
    requirements: [
      { title: '참여와 공개 범위', rules: ['링크를 받은 사람은 책 제목과 추천 이유를 볼 수 있어요.', '누가 어떤 책을 골랐는지는 운영자에게도 공개하지 않아요.'] },
      { title: '투표 마감과 재투표', rules: ['마감 시각까지 마지막으로 선택한 한 표만 집계해요.', '재투표는 하루 동안 진행하고, 다시 동점이면 운영자가 한 권을 골라요.'] },
    ], style: '종이책처럼 따뜻한 배경과 편안하게 읽히는 글씨',
    features: [
      { name: '한 권에 투표하기', roles: ['모임원', '운영자'], description: '추천 이유를 읽고 다음 달에 읽고 싶은 책을 골라요.', scenario: '모임 링크 열기 → 후보 선택 → 투표하기',
        branches: [{ when: '이미 투표했다면', result: '기존 선택을 보여주고 마감 전까지 바꿀 수 있어요.' }, { when: '투표가 끝났다면', result: '투표 대신 결과를 보여줘요.' }] },
      { name: '책 추천하기', roles: ['모임원', '운영자'], description: '읽고 싶은 책을 후보에 올려요.', scenario: '책 검색 → 추천 이유 쓰기 → 후보 등록' },
      { name: '투표 마감하기', roles: ['운영자'], description: '운영자가 정한 시각에 투표를 마치고 결과를 공개해요.', scenario: '마감 시각 설정 → 자동 집계 → 선정 도서 발표',
        branches: [{ when: '공동 1위라면', result: '동점인 책만 모아 재투표를 열어요.' }, { when: '아무도 투표하지 않았다면', result: '운영자에게 새 마감 시각을 정해 달라고 알려요.' }] },
    ],
    designs: [
      { name:'고요한 서재', background:'#eee6d5',surface:'#fffaf0',text:'#36271d',accent:'#814320',onAccent:'#ffffff',font:'serif',size:18,radius:4,spacing:22,weight:'600',shadow:false },
      { name:'포근한 오후', background:'#fae7dc',surface:'#fffcf7',text:'#49252d',accent:'#a0354f',onAccent:'#ffffff',font:'rounded',size:16,radius:22,spacing:18,weight:'800',shadow:true },
      { name:'숲속 책방', background:'#e0e8db',surface:'#fffdf5',text:'#203321',accent:'#255443',onAccent:'#ffffff',font:'sans',size:17,radius:10,spacing:16,weight:'700',shadow:false },
    ],
};

const light = { ...book.designs[1], name: '맑은 아침', font:'sans', weight:'600', radius:12, background:'#eef4ff', surface:'#ffffff', text:'#132b4a', accent:'#2454bf' };
const dark = { ...light, name:'한밤의 작업실', background:'#10131b', surface:'#1e2432', text:'#f2f5fb', accent:'#a4c7ff', onAccent:'#152343', radius:6, spacing:14 };
const leaf = { ...book.designs[2], name:'산책길' };

export function makeDraftExamples(revision: string) {
  const samples = [
    book,
    {
      name:'한 줄 일기', keywords: ['일상', '기록', '감정'], purpose:'personal', form:'web', providers:[], needs_server:false,
      description:'브라우저를 열어 오늘의 기분을 한 문장으로 남겨요.',
      audience:'24세 · 취업을 준비하는 대학생', problem:'매일 긴 글을 쓰려니 일주일을 넘기기 어려워요.',
      persona:{name:'이수민',story:'하루를 마치면 노트북으로 내일 할 일을 정리해요. 자기 전 1분은 오늘을 돌아보는 데 쓰고 싶어요.',avatar:{age:'young',hair:'bob',face:'round',glasses:false}},
      form_reason:'매일 쓰는 노트북에서 즐겨찾기만 열면 바로 쓸 수 있어요.',
      features:[{name:'오늘 기록하기',description:'날짜별로 한 문장을 남겨요.',scenario:'오늘 날짜 선택 → 한 줄 입력 → 저장'}],
      requirements:'일기는 이 브라우저에만 저장해요.',style:'따뜻한 종이와 잉크',designs:[book.designs[1]],
    },
    {
      name:'산책 수첩', keywords: ['산책', '경로', '기록'],purpose:'personal',form:'mobile',providers:[],needs_server:false,
      description:'길에서 발견한 식물을 사진과 위치로 기억해요.',
      audience:'67세 · 동네 숲 해설 자원봉사자',problem:'사진만 보고는 어느 산책길에서 찍었는지 떠올리기 어려워요.',
      persona:{name:'윤태호',story:'아침마다 동네 숲을 한 바퀴 돌아요. 계절마다 같은 나무를 찾아 잎이 어떻게 달라지는지 기록해요.',avatar:{age:'older',hair:'crop',face:'square',glasses:true}},
      form_reason:'산책하며 카메라로 촬영하고 그 자리에서 위치를 함께 남길 수 있어요.',
      features:[{name:'식물 기록하기',description:'촬영한 사진에 위치와 메모를 붙여요.',scenario:'사진 촬영 → 위치 확인 → 저장',branches:[{when:'위치 권한을 거절하면',result:'장소를 직접 적을 수 있어요.'}]},{name:'기록 다시 보기',description:'날짜별로 사진을 모아 봐요.',scenario:'달력 열기 → 날짜 선택 → 사진 보기'}],
      requirements:'인터넷이 없어도 사진을 기기에 저장해요.',style:'큰 글자와 또렷한 색',designs:[{...leaf,size:21},{...light,size:20}],
    },
    {
      name:'동네 코트', keywords: ['운동', '동네', '예약'],purpose:'public',form:'mobile',providers:['kakao','google'],needs_server:true,
      description:'가까운 테니스 모임을 찾고 빈자리가 나면 바로 참여해요.',
      audience:'35세 · 주말 테니스 동호인',problem:'취소 자리가 생겨도 채팅을 늦게 보면 참여할 기회를 놓쳐요.',
      persona:{name:'박지호',story:'이사 온 동네에서 주말마다 함께 운동할 사람을 찾고 있어요. 걸어서 갈 수 있는 코트를 선호해요.',avatar:{age:'adult',hair:'waves',face:'square',glasses:false}},
      alternatives:[{name:'단체 채팅방',description:'모임 소식을 공유하고 댓글로 참가자를 모아요.'}],
      form_reason:'주변 코트를 찾고 이동 중에도 빈자리 알림을 받을 수 있어요.',
      features:[
        {name:'모임 찾기',roles:['방문자','회원'],description:'거리와 시간으로 모임을 찾아요.',scenario:'동네 선택 → 날짜 선택 → 목록 보기'},
        {name:'참가 신청',roles:['회원'],description:'희망하는 날짜에 한 자리를 신청해요.',scenario:'모임 선택 → 신청 → 참가 확정',branches:[{when:'정원이 찼다면',result:'대기 명단에 넣고 순번을 보여줘요.'}]},
        {name:'모임 열기',roles:['운영자'],description:'코트와 시작 시간을 정해요.',scenario:'코트 선택 → 시간과 정원 입력 → 모집 시작'},
        {name:'참가 취소',roles:['회원'],description:'내 신청을 취소해요.',scenario:'내 모임 → 취소 → 다음 대기자에게 알림'},
        {name:'출석 확인',roles:['운영자'],description:'현장에서 참석자를 확인해요.',scenario:'명단 열기 → 참석자 선택 → 출석 저장'},
      ],
      requirements:[{title:'대기 순서',rules:['먼저 신청한 사람부터 안내해요.','10분 내 답이 없으면 다음 사람에게 넘겨요.']},{title:'개인정보',rules:['참가자끼리는 별명만 볼 수 있어요.']}],
      style:'활기찬 운동장',designs:[leaf,light,dark],
    },
    {
      name:'자리 있나요', keywords: ['공간', '좌석', '현황'],purpose:'public',form:'web',providers:[],needs_server:true,
      description:'도서관에 출발하기 전에 열람실 빈자리를 확인해요.',
      audience:'19세 · 수험생',problem:'도서관에 도착한 뒤에야 만석이라는 걸 알게 돼요.',
      persona:{name:'최유진',story:'수업이 끝나면 집 근처 도서관 두 곳 중 한 곳에서 공부해요.',avatar:{age:'young',hair:'waves',face:'oval',glasses:true}},
      form_reason:'버스 정류장에서도 링크를 열어 바로 확인할 수 있어요.',
      features:[{name:'빈자리 확인',description:'도서관에서 제공하는 좌석 정보를 모아 보여줘요.',scenario:'도서관 선택 → 층별 남은 자리 확인',branches:[{when:'갱신이 늦어지면',result:'마지막으로 확인한 시간을 표시해요.'}]}],
      requirements:'',style:'간결한 안내판',designs:[light,dark],
    },
    {
      name:'파일 정리함', keywords: ['파일', '분류', '자동화'],purpose:'public',form:'desktop',providers:[],needs_server:false,
      description:'수백 장의 사진 이름을 촬영 날짜 순으로 한 번에 바꿔요.',
      audience:'41세 · 프리랜서 사진가',problem:'납품할 파일을 하나씩 고치다 보면 이름이 겹치거나 순서가 뒤섞여요.',
      persona:{name:'한지안',story:'매주 여러 행사에서 사진을 찍어요. 촬영이 끝나면 작업실에서 행사별로 파일을 정리해요.',avatar:{age:'adult',hair:'bob',face:'oval',glasses:false}},
      form_reason:'컴퓨터의 폴더를 직접 열고 원본 파일 이름을 한 번에 바꿀 수 있어요.',
      features:[{name:'변경 결과 미리보기',description:'변경 전후 이름을 비교해요.',scenario:'폴더 선택 → 이름 규칙 입력 → 결과 확인'},{name:'이름 일괄 변경',description:'확인한 파일만 한 번에 변경해요.',scenario:'파일 선택 → 변경 → 결과 확인',branches:[{when:'이름이 겹치면',result:'해당 파일을 건너뛰고 목록으로 알려줘요.'}]}],
      requirements:'사진을 외부로 전송하지 않아요.',style:'밀도 높은 작업 화면',designs:[dark,light,leaf],
    },
  ];
  return samples.map(({purpose,...draft})=>({...draftSchema.parse(draft),purpose,revision}));
}
