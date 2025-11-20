export {};

declare global {
  interface Window {
    environment: {
      platform: NodeJS.Platform;
      versions: NodeJS.ProcessVersions;
    };
  }
}
