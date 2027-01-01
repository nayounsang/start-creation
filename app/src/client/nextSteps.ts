import type { Draft } from "../server/idea";

export const appleAccount = "Apple Developer(연 99달러)";
const consoles = {
  google: "Google Cloud",
  kakao: "카카오 디벨로퍼스",
  apple: appleAccount,
};

export function nextSteps({
  form,
  purpose,
  providers,
  needs_server,
}: Pick<Draft, "form" | "purpose" | "providers" | "needs_server">) {
  const mobile = form === "mobile";
  const personal = purpose === "personal";
  const steps = [
    {
      title: "환경 설정",
      detail: "필요한 프로그램을 설치하고 프로젝트에 기획서와 디자인 시안을 저장해요.",
      accounts: mobile ? ["GitHub", "Expo"] : ["GitHub"],
    },
  ];
  if (providers.length) {
    steps.push({
      title: "로그인 기능 연결",
      detail: "개발 중에 로그인 연결을 요청하면 각 서비스에 앱을 등록하고 연결해요.",
      accounts: providers.map((p) => consoles[p]),
    });
  }
  const accounts = needs_server || providers.length ? ["Supabase"] : [];
  if (!personal && form === "web")
    accounts.push("Vercel(개인·비상업용 무료, Pro 월 20달러부터)");
  if (mobile || (!personal && form === "desktop")) {
    if (!providers.includes("apple"))
      accounts.push((mobile ? "아이폰" : "Mac") + "용 " + appleAccount);
    if (!personal)
      accounts.push(
        mobile
          ? "Google Play Console(최초 1회 25달러)"
          : "Windows용 Azure 서명(Basic 월 9.99달러부터) 또는 별도 인증서(업체별 상이)",
      );
  }
  steps.push({
    title: personal ? "내 기기에 설치" : "배포",
    detail: personal
      ? "완성한 서비스를 내 기기에서 쓸 수 있게 준비해요."
      : {
          web: "다른 사람도 링크로 접속할 수 있게 웹사이트를 공개해요.",
          mobile:
            "테스트를 진행하고, 원하실 때 앱스토어와 구글 플레이 심사를 신청해요.",
          desktop: "배포할 운영체제를 고르고 설치 파일에 서명해요.",
        }[form],
    accounts,
  });
  return steps;
}
