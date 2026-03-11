# Quick Deployment Checklist

## ✅ Pre-Deployment Checklist

- [ ] Test the application locally (both frontend and backend running)
- [ ] Verify email delivery works
- [ ] Verify AI summary generation works
- [ ] All sensitive data is in `.env` (not hardcoded)
- [ ] `.gitignore` includes `.env` and sensitive files

## 📦 GitHub Setup

```bash
# Initialize git (if not done)
git init
git add .
git commit -m "Production-ready AI Sales Summary Generator"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/ai-sales-summary.git
git branch -M main
git push -u origin main
```

## 🚀 Deploy Backend (Render)

1. Visit: https://render.com
2. New → Web Service
3. Connect GitHub repo
4. Settings:
   - Root Directory: `backend`
   - Build: `npm install`
   - Start: `node src/server.js`
5. Add environment variables (copy from `.env`)
6. Deploy!
7. Copy URL: `https://YOUR-SERVICE.onrender.com`

## 🌐 Deploy Frontend (Vercel)

1. Visit: https://vercel.com
2. Import Project → Select GitHub repo
3. Settings:
   - Root Directory: `frontend`
   - Framework: Vite
4. Environment Variable:
   - `VITE_API_URL` = `https://YOUR-BACKEND.onrender.com/api`
5. Deploy!
6. Copy URL: `https://YOUR-PROJECT.vercel.app`

## 🔄 Post-Deployment

1. Update `FRONTEND_URL` in Render to your Vercel URL
2. Redeploy backend service on Render
3. Test the live application
4. Check Swagger docs: `https://YOUR-BACKEND.onrender.com/api/docs`

## 🎯 Testing Live Deployment

1. Open frontend URL
2. Upload `test-data/sales_q1_2026.csv`
3. Enter your email
4. Click "Generate Summary"
5. Check email (might take 30-60s on Render free tier cold start)

---

**Need help?** Check [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.
