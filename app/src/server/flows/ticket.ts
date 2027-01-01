export type TicketNextInput = {
  status: 'todo' | 'doing' | 'approved' | 'done';
  dependenciesDone: boolean;
  uiChange: boolean;
  designDecision: 'missing' | 'change' | 'accept';
  loginRequired: boolean;
  loginRegistered: boolean;
  verificationFailed: boolean;
  merged: boolean;
};

export function ticketNext(input: TicketNextInput) {
  if (input.status === 'done' || input.merged) return { step: 'complete' as const };
  if (!input.dependenciesDone) return { step: 'dependency' as const };
  if (input.uiChange && input.designDecision === 'change') return { step: 'design' as const, action: 'revise' as const };
  if (input.uiChange && input.designDecision === 'missing') return { step: 'design' as const, action: 'request' as const };
  if (input.loginRequired && !input.loginRegistered) return { step: 'login' as const };
  if (input.verificationFailed) return { step: 'verification' as const };
  if (input.status === 'todo' || input.status === 'approved' || input.status === 'doing') return { step: 'implementation' as const };
  return { step: 'review' as const };
}
