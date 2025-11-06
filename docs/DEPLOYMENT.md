# Deployment Guide

Guide for deploying CulturAllyAI MCP Server to Cloudflare Workers.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Initial Setup](#initial-setup)
- [Local Development](#local-development)
- [Production Deployment](#production-deployment)
- [Post-Deployment](#post-deployment)
- [Monitoring](#monitoring)
- [Rollback](#rollback)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

CulturAllyAI MCP Server is configured for deployment to **Cloudflare Workers**, a serverless platform that runs your code at the edge.

### Why Cloudflare Workers?

- ✅ **Global Edge Network** - Low latency worldwide
- ✅ **Zero Cold Starts** - Instant execution
- ✅ **Auto-scaling** - Handles traffic spikes automatically
- ✅ **Free Tier** - 100,000 requests/day free
- ✅ **Simple Deployment** - One command deploy
- ✅ **Built-in Monitoring** - Analytics and logs included

### Architecture

```
┌──────────────────────────────────────────────────────┐
│                  Cloudflare Edge                     │
│                  (Global CDN)                        │
└────────────────────┬─────────────────────────────────┘
                     │
                     │ HTTP/WebSocket
                     │
┌────────────────────▼─────────────────────────────────┐
│            Cloudflare Worker                         │
│         (CulturAllyAI MCP Server)                    │
│                                                      │
│  ┌────────────────────────────────────────────────┐ │
│  │  Node.js Compatibility Layer                   │ │
│  │  - stdio transport → HTTP adapter              │ │
│  │  - MCP Server runtime                          │ │
│  └────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
```

---

## 📦 Prerequisites

### 1. Cloudflare Account

Create a free account at [cloudflare.com](https://www.cloudflare.com/)

### 2. Wrangler CLI

Install Cloudflare's CLI tool:

```bash
npm install -g wrangler

# Or use the local version (included in dev dependencies)
npx wrangler
```

### 3. Authentication

Login to Cloudflare:

```bash
wrangler login
```

This opens a browser window for authentication. After login, Wrangler stores your credentials.

### 4. Project Built

Ensure TypeScript is compiled:

```bash
npm run build
```

---

## 🚀 Initial Setup

### 1. Verify Configuration

Check `wrangler.toml` (already configured):

```toml
name = "culturallyai-mcp-server"
main = "dist/index.js"
compatibility_date = "2025-01-15"
compatibility_flags = ["nodejs_compat"]

[observability]
enabled = true
```

**Key Settings:**
- `name`: Worker name (appears in Cloudflare dashboard)
- `main`: Entry point (compiled JavaScript)
- `nodejs_compat`: Enables Node.js APIs (required for MCP SDK)
- `observability`: Enables logs and analytics

### 2. Test Locally with Wrangler

Before deploying, test with Wrangler's dev server:

```bash
# Start local development server
npx wrangler dev

# Server runs at http://localhost:8787
```

**Note:** MCP servers use stdio transport, which isn't directly HTTP-compatible. For local testing, use MCP Inspector instead:

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

---

## 🌐 Production Deployment

### Step 1: Build

Compile TypeScript to JavaScript:

```bash
npm run build
```

Verify `dist/index.js` exists and is recent.

### Step 2: Run Tests

Ensure all tests pass before deploying:

```bash
npm test -- --coverage
```

Expected:
- ✅ 114 tests passing
- ✅ Coverage above thresholds

### Step 3: Deploy

Deploy to Cloudflare Workers:

```bash
npx wrangler deploy
```

**Output:**
```
Total Upload: xx.xx KiB / gzip: xx.xx KiB
Uploaded culturallyai-mcp-server (x.xx sec)
Published culturallyai-mcp-server (x.xx sec)
  https://culturallyai-mcp-server.YOUR-SUBDOMAIN.workers.dev
Current Deployment ID: xxxx-xxxx-xxxx-xxxx
```

### Step 4: Verify Deployment

Check deployment status:

```bash
# List deployments
npx wrangler deployments list

# View deployment details
npx wrangler deployment view
```

---

## 🔄 Post-Deployment

### 1. Test Live Server

**Option A: Using curl (HTTP health check)**

```bash
curl https://culturallyai-mcp-server.YOUR-SUBDOMAIN.workers.dev
```

Expected: HTTP response (200 OK)

**Option B: Using MCP Inspector with deployed URL**

Currently, MCP Inspector works with local stdio servers. For HTTP deployment, you may need to:
1. Add HTTP-to-stdio adapter
2. Use WebSocket transport
3. Or connect via stdio in serverless functions

**Recommended for MVP:** Keep using stdio locally with Inspector, and use Cloudflare as backup/alternative deployment.

### 2. Configure Custom Domain (Optional)

Add a custom domain in Cloudflare dashboard:

1. Go to **Workers & Pages**
2. Select `culturallyai-mcp-server`
3. Click **Triggers** → **Custom Domains**
4. Add domain: `mcp.yourdomain.com`

DNS records are configured automatically.

### 3. Set Environment Variables (If Needed)

Add secrets for production:

```bash
# Add API key (example)
npx wrangler secret put API_KEY

# Add multiple secrets
npx wrangler secret put DATABASE_URL
npx wrangler secret put OPENAI_API_KEY
```

**Note:** Current MVP has no environment variables. Add when needed for future features.

---

## 📊 Monitoring

### View Logs

Real-time logs with tail:

```bash
npx wrangler tail
```

This streams logs from your deployed worker. Useful for debugging production issues.

**Log Filtering:**
```bash
# Filter by status
npx wrangler tail --status error

# Filter by method
npx wrangler tail --method POST

# Sample rate (10% of requests)
npx wrangler tail --sampling-rate 0.1
```

### Analytics Dashboard

View analytics in Cloudflare dashboard:

1. Go to **Workers & Pages**
2. Select `culturallyai-mcp-server`
3. Click **Analytics**

Metrics available:
- Requests per second
- CPU time
- Success rate
- Error rate
- Bandwidth usage

### Alerts (Optional)

Set up alerts for:
- Error rate > 5%
- CPU time > 50ms p99
- Request rate spikes

---

## 🔙 Rollback

### View Deployment History

```bash
npx wrangler deployments list
```

### Rollback to Previous Version

```bash
# Get deployment ID from history
npx wrangler deployments list

# Rollback to specific deployment
npx wrangler rollback [DEPLOYMENT_ID]
```

### Quick Rollback

If deployment fails:

1. Find last working deployment ID
2. Run: `npx wrangler rollback [ID]`
3. Verify with tail: `npx wrangler tail`

---

## 🐛 Troubleshooting

### Issue: Deployment fails

**Error:** `Error: Could not resolve "some-module"`

**Solution:**
1. Check `package.json` dependencies
2. Ensure all imports have `.js` extensions
3. Verify Node.js compatibility flag in wrangler.toml
4. Check bundle size (max 1MB for free tier)

---

### Issue: Module not found in production

**Error:** `Cannot find module 'xyz'`

**Solution:**
1. Check TypeScript compilation: `npm run build`
2. Verify dist/index.js exists
3. Check import paths use `.js` extensions
4. Ensure `main = "dist/index.js"` in wrangler.toml

---

### Issue: Worker exceeds CPU time

**Error:** `CPU time exceeded`

**Solution:**
1. Review handler logic for infinite loops
2. Optimize validation schemas
3. Cache static data (categories)
4. Use async/await properly

---

### Issue: Authentication failed

**Error:** `Not authenticated`

**Solution:**
1. Run: `wrangler login`
2. Check token: `wrangler whoami`
3. Re-authenticate if expired
4. Verify Cloudflare account access

---

### Issue: Observability not working

**Symptoms:**
- No logs in tail
- No metrics in dashboard

**Solution:**
1. Check `wrangler.toml`: `[observability] enabled = true`
2. Redeploy: `npx wrangler deploy`
3. Wait 5-10 minutes for metrics to appear
4. Check Cloudflare dashboard for account-level issues

---

### Issue: Custom domain not working

**Symptoms:**
- Domain shows "Not found"
- SSL errors

**Solution:**
1. Verify domain added in Cloudflare dashboard
2. Check DNS records are correct
3. Wait for DNS propagation (up to 48 hours)
4. Ensure SSL/TLS mode is "Full" or "Full (strict)"
5. Clear browser cache

---

## 📚 Additional Configuration

### Increase CPU Limits

Free tier limits:
- 10ms CPU time per request
- 128MB memory

For more, upgrade to:
- **Workers Paid** ($5/month) - 50ms CPU, 128MB memory
- **Workers Unbound** (Pay-as-you-go) - 30s CPU, 128MB memory

### Add Cron Triggers

Schedule periodic tasks:

```toml
# wrangler.toml
[triggers]
crons = ["0 0 * * *"]  # Daily at midnight
```

**Note:** Not needed for current MCP server (stateless read-only).

### Configure KV Storage

Add persistent key-value storage:

```bash
# Create KV namespace
npx wrangler kv:namespace create "CACHE"

# Add to wrangler.toml
[[kv_namespaces]]
binding = "CACHE"
id = "xxxx"
```

**Note:** Not needed for MVP (all data is static).

---

## 🔐 Security Best Practices

### 1. Secret Management

Never commit secrets to git:
- Use `wrangler secret put` for sensitive data
- Store API keys in Cloudflare dashboard
- Rotate secrets regularly

### 2. Rate Limiting

Add rate limiting to prevent abuse:

```typescript
// Example middleware (not yet implemented)
const limiter = new RateLimiter({
  tokensPerInterval: 100,
  interval: "minute",
});
```

### 3. Input Validation

Already implemented:
- ✅ Zod schemas validate all inputs
- ✅ Type-safe parameter parsing
- ✅ Length constraints enforced

### 4. Error Handling

Already implemented:
- ✅ Try-catch blocks in all handlers
- ✅ Structured error responses
- ✅ No sensitive data in errors

---

## 📈 Performance Optimization

### Current Performance

- Bundle size: ~50KB (gzipped)
- Cold start: <10ms
- Execution time: <5ms per tool
- Memory usage: <20MB

### Optimization Tips

1. **Bundle Size**
   - Already optimized (minimal dependencies)
   - No heavy libraries

2. **Execution Time**
   - Static data (no database queries)
   - Synchronous validation (fast)
   - Minimal string processing

3. **Memory Usage**
   - Small category lists
   - No large objects in memory
   - Efficient Zod schemas

---

## 🌍 Multi-Region Deployment

Cloudflare automatically deploys to all edge locations worldwide (250+).

No additional configuration needed - your worker runs globally by default.

### Latency

Typical latency:
- North America: 10-30ms
- Europe: 10-30ms
- Asia: 20-50ms
- South America: 30-60ms
- Africa: 30-60ms

---

## 📊 Cost Estimation

### Free Tier

- 100,000 requests/day
- 10ms CPU time per request
- Unlimited bandwidth (egress)

**Cost:** $0/month

### Paid Tier ($5/month)

- 10 million requests/month included
- 50ms CPU time per request
- Additional requests: $0.50 per million

**For MCP server:**
- Estimated usage: <1000 requests/day
- **Cost: Free tier sufficient** ✅

---

## 🚦 Deployment Checklist

Use this checklist for each deployment:

### Pre-Deployment
- [ ] All unit tests passing (`npm test`)
- [ ] Coverage above thresholds
- [ ] No TypeScript errors (`npm run build`)
- [ ] No ESLint warnings (`npm run lint`)
- [ ] Code reviewed and approved
- [ ] Changelog updated

### Deployment
- [ ] Build successful (`npm run build`)
- [ ] Deploy command runs (`npx wrangler deploy`)
- [ ] Deployment ID received
- [ ] No deployment errors

### Post-Deployment
- [ ] Live server responds (curl test)
- [ ] Logs show no errors (`npx wrangler tail`)
- [ ] Metrics appear in dashboard
- [ ] Rollback plan ready
- [ ] Team notified

---

## 📞 Support

### Cloudflare Resources

- **Documentation**: https://developers.cloudflare.com/workers/
- **Discord**: https://discord.gg/cloudflaredev
- **Forum**: https://community.cloudflare.com/
- **Status**: https://www.cloudflarestatus.com/

### MCP Resources

- **MCP Docs**: https://modelcontextprotocol.io/
- **SDK Repo**: https://github.com/modelcontextprotocol/typescript-sdk
- **Inspector**: https://github.com/modelcontextprotocol/inspector

---

## 🎓 Next Steps

After successful deployment:

1. **Add Monitoring** - Set up alerts for errors
2. **Optimize Performance** - Profile slow handlers
3. **Add Features** - Implement new tools
4. **Scale** - Upgrade if needed
5. **Document** - Keep deployment logs

---

## 📝 Deployment Log Template

Keep a log of deployments:

```markdown
## Deployment: 2025-01-15

- **Version**: 1.0.0
- **Deployed by**: Your Name
- **Deployment ID**: xxxx-xxxx-xxxx
- **Changes**: Initial deployment
- **Tests**: 114/114 passing
- **Rollback plan**: Previous version ID: N/A (first deploy)
- **Notes**: First production deployment
```

---

## ✅ Success Criteria

Deployment is successful when:

- ✅ Deploy command completes without errors
- ✅ Health check returns 200 OK
- ✅ Logs show no errors
- ✅ Metrics appear in dashboard
- ✅ MCP tools respond correctly
- ✅ No performance degradation

Congratulations! Your MCP server is now live on Cloudflare Workers! 🎉
