# Architecture

## System Diagram

```mermaid
flowchart LR
  User["WhatsApp user"] --> Twilio["Twilio WhatsApp Sandbox"]
  Twilio --> Webhook["POST /webhook"]
  Webhook --> Pipeline["Website pipeline"]
  Pipeline --> AI["AI processor"]
  AI --> Generator["Static site generator"]
  Generator --> Deployer["Deployment adapter"]
  Deployer --> Host["Local server or Netlify"]
  Host --> Webhook
  Webhook --> Twilio
  Twilio --> User
```

## Data Flow

1. WhatsApp sends a webhook payload with `From` and `Body`.
2. The server acknowledges the user and starts the generation pipeline.
3. The AI processor extracts a structured requirement object:

```json
{
  "type": "restaurant",
  "businessName": "Bella Italia",
  "sections": ["hero", "menu", "about", "contact"],
  "colorScheme": "warm",
  "style": "modern"
}
```

4. The content generator creates page copy, feature cards, menu/service items, and calls to action.
5. The static site builder writes `index.html`, `styles.css`, and `script.js`.
6. The deployment adapter either serves the site locally or deploys through Netlify CLI.
7. The webhook returns a WhatsApp/Twilio response with the generated URL.

## Design Decisions

- **Twilio Sandbox over Business API**: It is officially supported and does not require WhatsApp Business approval.
- **Provider-based AI**: Groq/Ollama can be used for real LLM extraction, while the fallback parser keeps the project demoable without keys.
- **Static websites**: Static files deploy quickly, load fast, and naturally meet SEO/performance requirements.
- **Adapter deployment pattern**: `local` mode makes testing reproducible; `netlify-cli` mode gives real free hosting.
- **Dependency-free core**: The app uses Node built-ins to reduce setup failures during review.

## Error Handling

- Invalid or empty messages return a clarification response.
- AI failures fall back to deterministic extraction.
- Deployment failures return a user-friendly WhatsApp message and log the technical error.
- Generated site IDs include random suffixes to avoid collisions.

## Security Notes

- Secrets are loaded from `.env` and excluded through `.gitignore`.
- Webhook input is normalized before use.
- Generated file paths use slugs and IDs rather than raw user input.
- Production deployments should add Twilio signature validation and rate limiting.
