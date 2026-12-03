interface Window {
  desktop: {
    getAppVersion: () => Promise<string>;
    openExternal: (url: string) => Promise<boolean>;
  };
}
