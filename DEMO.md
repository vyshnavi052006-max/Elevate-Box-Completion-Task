# Demo Video Script

Record a 3-5 minute video with this flow.

## Preparation

Open two terminals:

```bash
npm start
```

```bash
npm run demo
```

If using WhatsApp Sandbox, also run:

```bash
ngrok http 5000
```

## Recording Flow

1. Show the project folder and briefly explain the goal.
2. Show the server running on `http://localhost:5000`.
3. Send or simulate: `I need a website for my Italian restaurant, Bella Italia`.
4. Show logs for AI extraction, generation, and deployment.
5. Open the returned website URL.
6. Repeat quickly with a portfolio and bakery store request.
7. Explain one technical decision: provider adapters for AI and deployment.
8. Mention one future improvement: voice notes or website edit commands.

## Suggested Closing

"The system is end-to-end in local mode, and it can be connected to Twilio WhatsApp Sandbox and Netlify with environment variables for a public deployment demo."
