<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1HP-bTnVXzYEcwDpwrlIVPJruLli6aN64

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Electron Desktop App

The project now ships with an Electron shell so the same React experience can run as a desktop app on macOS, Windows, and Linux.

### Tooling setup

All Electron-specific tooling (`electron`, `electron-builder`, `concurrently`, `cross-env`, `nodemon`, and `wait-on`) is preconfigured in `package.json`. The main entry is `dist-electron/main.js`, which is produced by compiling the TypeScript sources in `electron/` using `tsconfig.electron.json`.

### Development workflow

Run both the Vite dev server (renderer) and the Electron main process together:

```
npm run dev
```

The script starts `vite` on port `5173`, continuously recompiles the Electron sources, waits for `dist-electron/main.js`, and then boots Electron pointed at the dev server URL.

### Building and packaging

Produce production assets for both processes:

```
npm run build
```

Then package installers for macOS (dmg/zip), Windows (nsis/zip), and Linux (AppImage/tar.gz) in one step:

```
npm run package
```

The generated installers include `dist/` (Vite build output) and `dist-electron/` (Electron main/preload scripts) so the desktop build behaves the same as the web version.
