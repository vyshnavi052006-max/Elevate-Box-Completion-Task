# WhatsApp AI Website Generator

This project is a working implementation of the ElevateBox internship task: a WhatsApp-style automation that understands a website request, generates a responsive static website, deploys it, and returns a live URL.

The app runs fully in local demo mode with no paid services. For a real WhatsApp demo, connect Twilio WhatsApp Sandbox. For real public deployment, set `HOSTING_PROVIDER=netlify-cli` and provide a Netlify token.

## What This Does

- Receives WhatsApp webhook messages through `POST /webhook`.
- Extracts website requirements using Groq, Ollama, or a built-in fallback parser.
- Generates production-ready static HTML, CSS, and JavaScript.
- Serves generated websites locally or deploys them with Netlify CLI.
- Sends a WhatsApp-compatible response containing the generated URL.

## Tech Stack

- **Node.js 18+**: Built-in HTTP server and `fetch`, so setup stays lightweight.
- **Twilio WhatsApp Sandbox**: Official WhatsApp testing path without Business API approval.
- **Groq/Ollama optional AI**: Free-tier or local LLM options, with a deterministic fallback.
- **Static HTML/CSS/JS generator**: Fast, SEO-friendly, responsive output.
- **Netlify CLI optional deployment**: Simple automated free hosting path.

## Project Structure

```text
src/
  ai/              Requirement extraction and content generation
  cli/             Local demo runner
  deployment/      Local and Netlify deployment adapters
  generator/       Static website builder
  whatsapp/        Twilio webhook and outbound response helpers
  index.js         HTTP server entry point
  pipeline.js      End-to-end orchestration
docs/
  ARCHITECTURE.md  System design and data flow
  DEMO.md          Demo recording script
tests/
  run-tests.js     Dependency-free smoke tests
```

## Setup

1. Install Node.js 18 or newer.
2. Open this folder in VS Code.
3. Copy the environment template:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

4. Start the server:

```bash
npm start
```

5. Open:

```text
http://localhost:5000/health
```

## Local End-to-End Test

Run:

```bash
npm run demo
```

This simulates three WhatsApp messages:

- Restaurant website
- Photography portfolio
- Bakery store

Each run generates a website under `generated-sites/` and prints a URL like:

```text
http://localhost:5000/sites/bella-italia-a1b2c3/
```

Keep `npm start` running, then open the printed URL in your browser.

## WhatsApp Sandbox Test

1. Create a Twilio account.
2. Go to Messaging -> Try it out -> WhatsApp Sandbox.
3. Run the app locally:

```bash
npm start
```

4. Expose your server with ngrok:

```bash
ngrok http 5000
```

5. Set the Twilio sandbox webhook to:

```text
https://your-ngrok-url.ngrok-free.app/webhook
```

6. Join the Twilio sandbox from your phone and send:

```text
I need a modern restaurant website for Bella Italia with a menu and contact section
```

The webhook returns TwiML immediately with the generated URL.

## Real Deployment With Netlify

Install Netlify CLI:

```bash
npm install -g netlify-cli
```

Set these values in `.env`:

```bash
HOSTING_PROVIDER=netlify-cli
NETLIFY_AUTH_TOKEN=your_token
NETLIFY_SITE_PREFIX=elevatebox-site
```

Then run the same WhatsApp or demo flow. The deployer calls Netlify CLI and returns the deployed URL.

## Environment Variables

- `PORT`: HTTP server port. Default: `5000`.
- `APP_BASE_URL`: Base URL used for local generated site links.
- `AI_PROVIDER`: `fallback`, `groq`, or `ollama`.
- `GROQ_API_KEY`: Required only for Groq.
- `OLLAMA_HOST`: Required only for Ollama.
- `HOSTING_PROVIDER`: `local` or `netlify-cli`.
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER`: Needed for outbound Twilio REST messages. The webhook response itself works without them.

## Manual Testing Checklist

- Run `npm test`.
- Run `npm start`.
- In another terminal, run `npm run demo`.
- Open the generated restaurant, portfolio, and store URLs.
- Resize the browser to mobile width and verify the layout.
- Test vague input like `I need a website` and confirm it asks for clarification or uses safe defaults.

## Known Limitations

- Voice message transcription is documented as a future enhancement, not implemented.
- Netlify deployment requires Netlify CLI to be installed globally.
- The fallback AI parser is rule-based; use Groq or Ollama for richer extraction.
- Local deployment URLs are only accessible on your machine unless exposed with ngrok.

## Future Improvements

- Add Redis-backed background jobs for high concurrency.
- Add voice note transcription through Whisper or Groq audio APIs.
- Add website editing commands such as "make the header blue".
- Add a small analytics dashboard for generated sites.
- Add multiple templates per website category.
