# Deploy to Render.com

## Step-by-Step Deployment Guide

### 1. Prepare Your Project

Create `render.yaml` in project root:

```yaml
services:
  - type: web
    name: tempauth
    env: node
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: NODE_VERSION
        value: 18.20.3
```

### 2. Update package.json

Make sure you have:

```json
{
  "engines": {
    "node": ">=18.0.0"
  }
}
```

### 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/tempauth.git
git push -u origin main
```

### 4. Deploy on Render

1. Go to https://render.com
2. Sign up with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name:** tempauth
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

6. Add Environment Variables:
   - `PORT` = `5000`
   - `MONGO_URI` = Your MongoDB Atlas connection string
   - `JWT_SECRET` = Your secret key
   - `SESSION_SECRET` = Your session secret
   - `GOOGLE_CLIENT_ID` = Your Google OAuth client ID
   - `GOOGLE_CLIENT_SECRET` = Your Google OAuth secret

7. Click "Create Web Service"

### 5. Update Google OAuth Callback

After deployment, your URL will be: `https://tempauth.onrender.com`

Update in Google Cloud Console:
- Authorized redirect URIs: `https://tempauth.onrender.com/api/auth/google/callback`
- Authorized JavaScript origins: `https://tempauth.onrender.com`

### 6. Update Passport Config

Update `config/passport.js`:

```javascript
callbackURL: process.env.CALLBACK_URL || "http://localhost:5000/api/auth/google/callback"
```

Add to Render environment variables:
- `CALLBACK_URL` = `https://tempauth.onrender.com/api/auth/google/callback`

---

## MongoDB Atlas Setup

1. Go to https://mongodb.com/cloud/atlas
2. Create free cluster
3. Add IP whitelist: `0.0.0.0/0` (allow all)
4. Create database user
5. Get connection string
6. Add to Render environment variables as `MONGO_URI`

---

## Testing After Deployment

1. Visit: `https://tempauth.onrender.com`
2. Register/Login
3. Test location tracking
4. Share URL with others - they can track in real-time!

---

## Free Tier Limitations

- App sleeps after 15 min of inactivity
- First request may be slow (cold start)
- 750 hours/month free
- Good for testing and demos

---

## Troubleshooting

**Issue: App not loading**
- Check logs in Render dashboard
- Verify environment variables
- Check MongoDB connection

**Issue: OAuth not working**
- Update Google OAuth redirect URLs
- Update CALLBACK_URL in Render

**Issue: Location not updating**
- Socket.IO should work fine on Render
- Check browser console for errors
