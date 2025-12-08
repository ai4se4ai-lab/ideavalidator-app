# 🎯 Deployment Summary - Your Setup


## Configure Your App

Create `.env.local` in your app root:
```env
NEXT_PUBLIC_N8N_WEBHOOK_URL=https://n8n.srv1178298.hstgr.cloud/webhook-test/ideavalidator-scrape
```

You should get a JSON response with Reddit and newsletter data.

## Support

- **n8n Logs:** `docker logs n8n`
- **Restart n8n:** `cd /opt/n8n && docker compose restart`
- **Check Status:** `docker ps | grep n8n`

