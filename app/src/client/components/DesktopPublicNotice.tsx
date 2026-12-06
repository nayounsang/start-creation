// Shown when a public service picks the desktop form: giving the app to other people needs paid signing
// (see PROJECT_CREATION.md, "배포"). deploy-service guides it when the service is ready.
export function DesktopPublicNotice({
  purpose,
  form,
}: {
  purpose?: string;
  form?: string;
}) {
  if (purpose !== "public" || form !== "desktop") return null;
  return (
    <aside className="notice" role="note" aria-label="데스크톱 공개 안내">
      <strong>데스크톱 앱을 배포하려면 유료 서명이 필요해요</strong>
      <p>
        서명이 없으면 다른 사람 컴퓨터가 경고를 띄워 설치하기 어려워요. 맥은
        애플 개발자 계정(1년 약 99달러), 윈도우는 서명 인증서나 서명
        서비스가 있어야 해요. 준비 방법은 배포할 때 안내해 드려요. 비용 없이
        누구나 쓰게 하려면 웹을 추천해요.
      </p>
    </aside>
  );
}
