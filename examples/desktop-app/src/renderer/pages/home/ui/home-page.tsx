import { useEffect, useState } from 'react';

export function HomePage() {
  const [version, setVersion] = useState('');

  useEffect(function loadAppVersion() {
    void window.desktop.getAppVersion().then(setVersion);
  }, []);

  return (
    <main className="bg-background text-foreground grid min-h-screen place-items-center p-8 text-center font-sans">
      <div>
        <h1 className="text-xl font-semibold">앱이 실행되었습니다.</h1>
        <p
          className="text-muted-foreground mt-2 text-sm"
          data-testid="app-version"
        >
          {version ? `버전 ${version}` : '버전을 불러오는 중입니다.'}
        </p>
      </div>
    </main>
  );
}
