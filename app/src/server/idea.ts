import { z } from 'zod';

const questions = [
  ['audience', '어떤 분들을 타겟으로 하나요?', '예: 부산에 사는 30대 여성 중 퇴근 후 독서 모임에 참여하고 싶은 분들', '지역, 연령대, 성별, 직업, 관심사 중 서비스와 관련 있는 특징만 적어주세요.'],
  ['problem', '어떤 불편함을 해결하나요?', '예: 모임 전날마다 참석 인원을 다시 세야 해요.'],
  ['current', '이미 해결하려는 시도가 있나요?', '예: 단체 채팅에서 답을 받아 엑셀로 정리해요.'],
  ['features', '꼭 필요한 기능은 무엇인가요?', '예: 참석 여부를 한 번에 모으고 싶어요.'],
  ['scenario', '어떤 순서로 사용하면 좋을까요?', '예: 링크를 열고 날짜를 고르면 참석 신청이 끝나요.'],
  ['reference', '참고하고 싶은 서비스가 있나요?', '이름이나 링크와 함께 마음에 든 부분을 알려주세요.'],
  ['style', '어떤 느낌의 디자인으로 만들까요?', '예: 크림색 종이에 손으로 쓴 일기처럼 따뜻하게. 글씨는 크게요.'],
  ['constraints', '꼭 지켜야 할 조건이 있나요?', '예: 회원가입 없이 쓸 수 있어야 해요.'],
  ['exclude', '빼고 싶은 것이 있나요?', '예: 잦은 알림과 화려한 애니메이션은 싫어요.'],
];
const commercial = [
  ['difference', '다른 서비스와 어떤 점이 다르면 좋을까요?', '예: 소규모 모임에 꼭 필요한 기능만 담고 싶어요.'],
  ['revenue', '어떻게 수익을 내고 싶나요?', '예: 기본은 무료로, 큰 모임에만 월 이용료를 받아요.'],
  ['operations', '운영할 때 무엇을 관리해야 하나요?', '예: 참가비 입금과 환불 요청을 확인해야 해요.'],
];
export const ideaStep = {
  stage: 'idea',
  title: '어떤 서비스를 만들고 싶으세요?',
  description: '아이디어를 자유롭게 표현해 보세요. 제출하면 AI가 도와줄 거예요. 원하는 대로 개선할 수 있어요.',
  fields: [
    { id: 'purpose', label: '누가 이용하나요?', hint: '이용하는 사람에 따라 필요한 설정과 정책이 달라져요. 필요할 때 AI가 도와줄 거예요.', kind: 'choice', options: [
      { value: 'personal', label: '나만' }, { value: 'public', label: '다른 사람도' },
    ] },
    { id: 'idea', label: '아이디어', kind: 'textarea', hint: '생각나는 대로 자유롭게 적어주세요. 상상하는 서비스의 모습, 만들고 싶은 이유, 필요한 기능이나 원하는 분위기, 다른 것도 좋아요.' },
    { id: 'name', label: '서비스 이름', kind: 'text', required: false },
    { id: 'description', label: '한 줄 소개', kind: 'text', hint: '서비스를 한 문장으로 표현한다면요?', placeholder: '예: 세상의 모든 책을 내 손안에.', required: false },
    { id: 'keywords', label: '키워드', kind: 'text', hint: '서비스를 표현하는 단어를 적어주세요. 쉼표나 Enter로 구분해요.', placeholder: '예: 독서, 기록, 성장, 함께, 따뜻함', required: false },
    ...[...questions, ...commercial].map(([id, label, placeholder, hint], i) => ({
      id, label, placeholder, hint, kind: 'textarea', required: false,
      ...(i < questions.length ? {} : { show_when: { field: 'purpose', equals: 'public' } }),
    })),
  ],
};
export const attachmentSchema = z.object({
  field: z.string().max(40),
  name: z.string().trim().min(1).max(512),
  description: z.string().trim().max(2000).optional(),
  data: z.string().max(33_333_400),
});
export function checkIdea(answers: Record<string, string>, attached: boolean, attachments: z.infer<typeof attachmentSchema>[] = []) {
  if (!['personal', 'public'].includes(answers.purpose) || !answers.idea)
    throw new Error('누가 이용할지 고르고 아이디어를 적어주세요.');
  const allowed = ideaStep.fields.filter(f => !('show_when' in f && f.show_when) || answers.purpose === 'public');
  if (attachments.some(a => !allowed.some(f => f.id === a.field && f.kind === 'textarea')))
    throw new Error('자료를 첨부할 항목이 올바르지 않습니다.');
  if (Object.keys(answers).some(key => !allowed.some(f => f.id === key) &&
      !(attached && (key === 'file_name' || key === 'file_description'))))
    throw new Error('입력 항목이 올바르지 않습니다.');
}

const text = z.string().trim().min(1).max(2000);
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const draftSchema = z.object({
  name: text, description: text, keywords: z.array(text).min(1), audience: text, problem: text,
  persona: z.object({
    name: text, story: text,
    avatar: z.object({
      age: z.enum(['young', 'adult', 'older']),
      hair: z.enum(['crop', 'waves', 'bob', 'bun']),
      face: z.enum(['round', 'oval', 'square']),
      glasses: z.boolean(),
    }),
  }),
  alternatives: z.array(z.object({ name: text, description: text })).optional(),
  form_reason: text,
  form: z.enum(['web', 'mobile', 'desktop']),
  needs_server: z.boolean(),
  providers: z.array(z.enum(['google', 'kakao', 'apple'])).max(3),
  requirements: z.union([z.string().max(2000), z.array(z.object({ title: text, rules: z.array(text).min(1) }))]),
  style: text,
  features: z.array(z.object({ name: text, description: text, scenario: text.optional(),
    flow: z.array(text).min(2).optional(),
    bullets: z.array(text).min(1).optional(),
    steps: z.array(text).min(1).optional(),
    roles: z.array(text).optional(),
    branches: z.array(z.object({ when: text, result: text })).optional(),
  })).min(1),
  designs: z.array(z.object({
    name: text, background: color, surface: color, text: color, accent: color, onAccent: color,
    font: z.enum(['sans', 'serif', 'rounded']),
    size: z.int().min(14).max(22), radius: z.int().min(0).max(28), spacing: z.int().min(12).max(28),
    weight: z.enum(['500', '600', '700', '800']), shadow: z.boolean(),
  })).min(1).max(3),
});
export type Draft = z.infer<typeof draftSchema> & { purpose: string, revision: string, section?: string, choice?: number };
