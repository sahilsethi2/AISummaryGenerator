# Deploying to Render (Backend)

## Step 1: Push Code to GitHub

1. Initialize git repository (if not already done):
```bash
git init
git add .
git commit -m "Initial commit - AI Sales Summary Generator"
```

2. Create a new repository on GitHub: https://github.com/new

3. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-sales-summary.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy Backend on Render

1. Go to https://render.com and sign up/login

2. Click **"New +"** → **"Web Service"**

3. Connect your GitHub repository

4. Configure the service:
   - **Name:** `ai-summary-backend`
   - **Region:** Oregon (US West) or closest to you
   - **Root Directory:** `backend`
   - **Environment:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node src/server.js`
   - **Plan:** Free

5. Add Environment Variables (click "Advanced" → "Add Environment Variable"):
   ```
   PORT=5000
   NODE_ENV=production
   LLM_PROVIDER=groq
   GROQ_API_KEY=GROQ_API_KEY=your_groq_api_key_here
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=sahil19908@gmail.com
   SMTP_PASS=fptttbcitlogslgk
   FRONTEND_URL=https://YOUR_FRONTEND_URL.vercel.app
   MAX_FILE_SIZE_MB=10
   ```

6. Click **"Create Web Service"**

7. Wait 3-5 minutes for deployment

8. Copy your backend URL: `https://ai-summary-backend.onrender.com`

## Step 3: Update Frontend URL

After frontend is deployed, update `FRONTEND_URL` environment variable in Render dashboard.

---

# Deploying to Vercel (Frontend)

## Step 1: Deploy Frontend

1. Make sure your code is pushed to GitHub

2. Go to https://vercel.com and sign up/login

3. Click **"Add New"** → **"Project"**

4. Import your GitHub repository

5. Configure the project:
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

6. Add Environment Variable:
   - **Name:** `VITE_API_URL`
   - **Value:** `https://ai-summary-backend.onrender.com/api`

7. Click **"Deploy"**

8. Wait 2-3 minutes for deployment

9. Copy your frontend URL: `https://ai-sales-summary.vercel.app`

## Step 2: Update Backend CORS

Go back to Render dashboard and update `FRONTEND_URL` to your Vercel URL:
```
FRONTEND_URL=https://ai-sales-summary.vercel.app
```

Then manually redeploy the backend service.

---

# Testing Deployment

1. Visit your Vercel frontend URL
2. Upload the test CSV file
3. Enter your email
4. Click "Generate Summary"
5. Check your email inbox

---

# Deployment URLs

After deployment, your URLs will be:

- **Frontend:** https://YOUR-PROJECT.vercel.app
- **Backend API:** https://ai-summary-backend.onrender.com
- **Swagger Docs:** https://ai-summary-backend.onrender.com/api/docs

---

# Important Notes

⚠️ **Render Free Tier:**
- Service spins down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds (cold start)
- Consider upgrading to paid tier ($7/month) for instant responses

⚠️ **Email Security:**
- For production, use environment variables in both platforms
- Consider using SendGrid, Resend, or AWS SES instead of Gmail SMTP
- If using Gmail, ensure "App Passwords" are enabled

⚠️ **API Keys:**
- Never commit `.env` files to Git
- Use Render's secret file feature for sensitive data if needed
