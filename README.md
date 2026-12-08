# Shraddhesh Jungade — Developer Portfolio

Live site: [shraddheshjungade.lat](https://shraddheshjungade.lat)

A responsive, multi-page portfolio for a Python developer, highlighting backend test automation, CI/CD, embedded firmware QA, network monitoring, and a personal AWS deployment project.

## Highlights

- Dedicated Home, Experience, Projects, About, and Contact pages
- Responsive layout for desktop and mobile screens
- Cross-page transitions, scroll reveals, and reduced-motion support
- Interactive workflow preview, project walkthroughs, and skill-to-project filters
- Recruiter quick view and a transparent portfolio-assistant chat widget
- Downloadable two-page résumé PDF
- Filterable project case studies covering OTT validation, firmware automation, SevOne monitoring, and AWS hosting
- Self-hosted Manrope and Instrument Serif fonts

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- AWS EC2 running Ubuntu and Nginx
- Let's Encrypt and Certbot for HTTPS

The site is static and has no package installation or build step.

The portfolio assistant includes a limited preview mode. To connect a live model, configure the optional Python API with server-side provider credentials and proxy `/api/` through Nginx. Follow [the assistant setup guide](docs/portfolio-assistant-setup.md); never put provider keys in browser code or commit them.

## Preview locally

From this directory, start a small local web server:

```sh
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Deploy on EC2

The production site runs on an Ubuntu EC2 instance with an Elastic IP. Nginx serves the files from `/var/www/html`.

For automatic deployments on every push to `main`, configure the repository secrets and EC2 access described in [the GitHub Actions deployment guide](docs/ec2-github-actions-deploy.md). The workflow copies only public site assets, validates Nginx, reloads it, and checks the live homepage.

1. Copy the website files (`*.html`, `*.css`, `script.js`, and `resume.pdf`) to the Nginx document root.
2. In the domain's DNS manager, point the root domain to the Elastic IP with an A record. Point `www` to the root domain with a CNAME record.
3. Configure Nginx to serve the site and redirect HTTP requests to HTTPS.
4. Issue a domain certificate with Certbot and keep automatic certificate renewal enabled.

Never commit SSH private keys, AWS credentials, or local environment files to this repository.
