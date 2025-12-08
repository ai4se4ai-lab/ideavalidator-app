# 🚀 Quick Setup Guide - Your VPS IP: 72.60.228.241

## Step 1: SSH into Your VPS

```bash
ssh root@72.60.228.241
```

Enter your root password when prompted.

## Step 2: Run the Setup Script

Copy and paste this entire command:

```bash
apt-get update && curl -fsSL https://get.docker.com | sh && systemctl enable docker && systemctl start docker && apt-get install -y docker-compose-plugin && mkdir -p /opt/n8n && cd /opt/n8n && cat > docker-compose.yml << 'EOF'
version: '3.8'
services:
  n8n:
    image: n8nio/n8n:latest
    container_name: n8n
    restart: always
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=ideavalidator2024
      - WEBHOOK_URL=http://72.60.228.241:5678/webhook/ideavalidator-scrape
    volumes:
      - n8n_data:/home/node/.n8n
volumes:
  n8n_data:
EOF
docker compose up -d && ufw allow 5678/tcp 2>/dev/null || true && sleep 10 && echo "✅ n8n is running at http://72.60.228.241:5678"
```

**Or** upload the `n8n/setup-with-ip.sh` file and run:
```bash
chmod +x setup-with-ip.sh
./setup-with-ip.sh
```

## Step 3: Access n8n

Open in your browser:
```
http://72.60.228.241:5678
```

**Login:**
- Username: `admin`
- Password: `ideavalidator2024`

## Step 4: Import the Workflow

1. In n8n, click **Workflows** → **Import from File**
2. Upload `n8n/workflow.json` from this project
3. Click **Save**
4. **Activate** the workflow (toggle the switch to ON)

## Step 5: Connect Your App

Create or update `.env.local` in your app root:

```env
NEXT_PUBLIC_N8N_WEBHOOK_URL=http://72.60.228.241:5678/webhook/ideavalidator-scrape
```

## Step 6: Test It!

1. Restart your app: `npm run dev`
2. Go to Dashboard
3. Click **Scrape Now**
4. You should see real content from Reddit and newsletters! 🎉

---

## Your Webhook URL

```
http://72.60.228.241:5678/webhook/ideavalidator-scrape
```

## Troubleshooting

### Check if n8n is running:
```bash
docker ps | grep n8n
```

### View logs:
```bash
docker logs n8n
```

### Restart n8n:
```bash
cd /opt/n8n && docker compose restart
```

### Can't access n8n?
Make sure port 5678 is open:
```bash
ufw allow 5678/tcp
ufw status
```

