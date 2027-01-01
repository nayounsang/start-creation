// What a ticket design card sends into the conversation after the user answers. The opinion goes in the message, in the
// user's own words: a model that only finds it inside a tool result can treat it as data to report instead of a request.
export function ticketHandoff(step: { ticket?: string; session_id: string }, answers: Record<string, string>) {
  const ticket = `티켓 ${step.ticket}`;
  if (answers.decision === "accept") {
    const choice = answers.choice ? `, 선택한 안 ${answers.choice.toUpperCase()}` : "";
    return `${ticket}의 시안을 승인했어요(세션 ${step.session_id}${choice}). read_flow로 선택한 시안과 티켓의 현재 상태를 확인하고, work-ticket의 next_ticket_step을 실제 티켓·프로젝트 설정과 대조해 호출한 뒤 반환된 다음 단계부터 지침을 따라 진행해 주세요. 등록 여부가 확인되지 않은 로그인은 완료로 보지 마세요.`;
  }
  const opinion = answers.feedback ? `"${answers.feedback}"` : "첨부한 이미지를 봐 주세요.";
  return `${ticket}의 시안을 고쳐 주세요(세션 ${step.session_id}). 제 의견: ${opinion} read_flow로 확인하고 work-ticket 지침에 따라 이 의견대로 바로 시안을 고쳐 같은 카드로 다시 보여 주세요. 의견을 되풀이해 알리거나 되묻지 말고 고쳐 주세요.`;
}
