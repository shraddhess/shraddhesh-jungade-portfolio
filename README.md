# Shraddhesh Jungade — Developer Portfolio

[Live portfolio](https://shraddheshjungade.lat) · [Résumé](resume.pdf)

A responsive, multi-page portfolio presenting Shraddhesh Jungade’s documented work as a Technology Analyst: Python test automation, OTT streaming validation, embedded firmware QA, CI/CD, and network monitoring.

## What’s here

- Five pages: Home, Experience, Projects, About, and Contact.
- Project case studies for OTT validation, firmware automation, SevOne monitoring, and this portfolio’s AWS deployment.
- Project filters, expandable workflow walkthroughs, and links connecting skills to project evidence.
- An illustrative OTT test-flow preview based on the profile’s REST API, Python/PyTest, ReportPortal, and Jenkins experience. It is an interface example, not a running CI/CD pipeline.
- A recruiter summary and résumé download.
- A portfolio assistant with conversational answers about verified work details. Preview mode answers a limited set of common questions; the optional Python API can connect a server-side OpenAI-compatible model. The live model is not enabled by this repository’s static-site deployment.
- Responsive layouts, reduced-motion support, and locally hosted Manrope and Instrument Serif fonts.

## Tech and deployment

The website frontend uses HTML, CSS, and vanilla JavaScript; it has no frontend build step or package dependencies. The live site is served by Nginx on Ubuntu EC2 and uses HTTPS through Let’s Encrypt/Certbot. GitHub Actions deploys the public website files to EC2 on pushes to `main`, validates Nginx, reloads it, and checks the homepage. See [the deployment guide](docs/ec2-github-actions-deploy.md).

The optional assistant backend is Python standard library code in `api/chat_server.py`. It is not part of the static-site deployment. To enable live AI, deploy that API separately, configure provider credentials only as server-side environment variables, and proxy `/api/` through Nginx. See [the assistant setup guide](docs/portfolio-assistant-setup.md). Never commit provider keys, SSH keys, or AWS credentials.

## Preview locally

From the repository root, run:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). The static preview uses the assistant’s limited fallback answers unless its API is separately configured.

## Profile accuracy

Portfolio claims and assistant answers are based on the experience and project details presented on the site. The project examples describe test and integration work; they do not claim that Shraddhesh designed a production API platform or that the sample workflow is an executable deployment pipeline.
