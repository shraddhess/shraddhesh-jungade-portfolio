# Automatic EC2 deployment

After this workflow is pushed to `main`, every push to `main` deploys the public static site to `/var/www/html` on the EC2 server, validates Nginx, reloads it, and checks the homepage URL. A manual run is also available from GitHub Actions using **Run workflow**.

The workflow deploys root-level HTML, CSS, JavaScript, PDF, image/icon files, `robots.txt`, `sitemap.xml`, and `assets/`. It does not publish `.git`, `api/`, `docs/`, or GitHub workflow files. It copies files without deleting unrelated files already in the Nginx document root.

## Add GitHub Actions secrets

In the repository on GitHub, open **Settings → Secrets and variables → Actions → New repository secret**. Add these four secrets:

| Secret | Value |
| --- | --- |
| `EC2_HOST` | EC2 public IPv4 address or DNS name |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | Full contents of the private `.pem` key used to SSH to this EC2 instance |
| `EC2_KNOWN_HOSTS` | Verified SSH host-key line for this EC2 address |

Never commit the private key or paste it into chat. To get a known-hosts line from your Mac, run `ssh-keyscan -H YOUR_EC2_PUBLIC_IP` and verify its fingerprint against the EC2 host before saving the output as `EC2_KNOWN_HOSTS`.

## EC2 requirements

- The instance security group must allow inbound SSH (port 22) from GitHub-hosted runners. Their IP addresses change; use a managed GitHub Actions runner or a tightly controlled ingress solution if you need a fixed source IP.
- The `ubuntu` SSH account must be able to write to `/tmp` and run these commands without an interactive password: `sudo -n cp`, `sudo -n nginx -t`, and `sudo -n systemctl reload nginx`. The standard Ubuntu EC2 image normally grants the `ubuntu` account passwordless sudo.
- Nginx must serve `/var/www/html`, and the public site must be reachable at `https://shraddheshjungade.lat/` for the final smoke check.

## Rollback

The workflow does not create full copies of the website on the EC2 disk because the instance previously ran out of disk space. To roll back, rerun the workflow for the desired earlier commit using GitHub Actions, or deploy that commit from a controlled checkout. Keep disk space available on the instance.
