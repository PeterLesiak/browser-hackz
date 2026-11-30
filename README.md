<div align="center">

# browser-hackz v1.0

</div>

<hr>

## Usage Guide

### 1. Host Setup (Home Machine)

Configure a model provider (either a local runner such as [LM Studio](https://lmstudio.ai/) or a [Google Gemini API key](https://aistudio.google.com/)), then start and expose the local bridge server:

1. **Start the LLM bridge server:**
   ```sh
   pnpm llm-bridge:start
   ```
2. **Expose port `3000`:** Forward port `3000` to make the bridge accessible remotely (for example, via the built-in **Ports** view in VS Code or a tunnel such as Cloudflare Tunnel).

---

### 2. Client Setup (Work Machine)

1. **Build the browser extension** (if the build artifacts are not already present):
   ```sh
   pnpm extension:build
   ```
2. **Load the extension in Chrome:**
   - Open `chrome://extensions/` in your browser.
   - Enable **Developer mode** in the top-right corner.
   - Click **Load unpacked** and select the `./packages/extension/build` directory.
