import type { McpServer } from '@modelcontextprotocol/server';

export function registerClientDiagnosis(server: McpServer) {
  server.registerTool(
    'diagnose_client',
    {
      description: 'Check the current ChatGPT desktop tab before planning. No arguments or saved samples needed.',
      annotations: { readOnlyHint: true },
    },
    async () => {
      // shortcut: ChatGPT 두 탭에서 관찰한 차이로, 공식 탭 식별자가 아니다. 앱 업데이트로 차이가 사라지면 재검증한다.
      // 현재 Claude 데스크톱에서는 설치한 로컬 스킬이 Code에서만 활성화되므로 이 판별을 거치지 않는다.
      const extensions = server.server.getClientCapabilities()?.extensions ?? {};
      const matchedTab = server.server.getClientVersion()?.name !== 'codex-mcp-client'
        ? null
        : Object.hasOwn(extensions, 'codex/connection-lease') ? 'codex' : 'chatgpt';
      return { content: [{ type: 'text', text: JSON.stringify({ matchedTab }) }] };
    },
  );
}
