# Deploy to Railway.app (Alternative)

## Quick Deployment

### 1. Install Railway CLI

```bash
npm install -g @railway/cli
```

### 2. Login

```bash
railway login
```

### 3. Initialize

```bash
railway init
```

### 4. Deploy

```bash
railway up
```

### 5. Add Environment Variables

```bash
railway variables set MONGO_URI="your_mongodb_uri"
railway variables set JWT_SECRET="your_jwt_secret"
railway variables set SESSION_SECRET="your_session_secret"
railway variables set GOOGLE_CLIENT_ID="your_google_client_id"
railway variables set GOOGLE_CLIENT_SECRET="your_google_client_secret"
```

### 6. Get Your URL

```bash
railway domain
```

---

## Using Railway Dashboard

1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose your repository
6. Add environment variables in settings
7. Deploy!

Your app will be live at: `https://your-app.railway.app`

---

## Advantages of Railway

- Easier than Render
- Good free tier
- Automatic deployments from GitHub
- Built-in monitoring
