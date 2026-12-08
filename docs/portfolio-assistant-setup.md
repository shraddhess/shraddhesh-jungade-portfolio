# Portfolio assistant setup

The chat widget runs in preview mode until a server-side AI provider is configured. The profile context is in `api/work-profile.json`; it contains only facts already presented on the portfolio. The server refuses oversized messages, limits requests per client IP, does not persist conversations, and never sends an API key to the browser.

## Local API

From the project root, start the API in Terminal:

```sh
python3 api/chat_server.py
```

It listens on `127.0.0.1:8767`. The static portfolio must route `/api/chat` and `/api/health` to that local process for live AI. When no route or provider is configured, the widget answers a small set of common questions from its published-facts preview and clearly labels those responses.

## Connect an OpenAI-compatible provider

Configure these environment variables in the API process, never in HTML or JavaScript:

```sh
PORTFOLIO_AI_API_KEY=your-provider-key
PORTFOLIO_AI_BASE_URL=https://api.openai.com/v1
PORTFOLIO_AI_MODEL=your-provider-model-id
```

For an OpenAI-compatible endpoint such as NVIDIA NIM, set `PORTFOLIO_AI_BASE_URL` to the provider's documented HTTPS base URL and `PORTFOLIO_AI_MODEL` to a model enabled for your account. Check that provider's pricing and usage limits; availability and free tiers can change. Do not paste keys into the repository or the website.

## Nginx on the portfolio EC2 host

Keep `api/chat_server.py` and `api/work-profile.json` outside the public web root, for example under `/opt/portfolio-assistant/api/`. Run the API as a service bound to localhost with the environment variables above loaded from a root-owned environment file. Set that file's permissions to `600` and do not put it under `/var/www/html`.

Add this location to the site's HTTPS server block, then validate and reload Nginx:

```nginx
location ^~ /api/ {
    client_max_body_size 8k;
    proxy_pass http://127.0.0.1:8767;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 30s;
}
```

The application applies an in-memory limit of 12 requests per client IP per minute. Use provider-side budgets/alerts as well; provider usage can incur charges. Messages are sent to the configured model provider only when live AI is active. The portfolio server does not save chat messages.
