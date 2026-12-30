# BAZAR – Deployment Guide

This React prototype can be deployed to the web in seconds using free platforms like **Vercel** or **Netlify**.

## Option 1: Deploy to Vercel (Recommended)

Vercel is built by the creators of Next.js and works great with Vite.

### Steps:

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial BAZAR prototype"
   git remote add origin https://github.com/YOUR_USERNAME/bazar.git
   git push -u origin main
   ```

2. **Sign up at Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "Sign up" and choose "Continue with GitHub"

3. **Create a new project:**
   - Click "New Project"
   - Select your `bazar` repository
   - Vercel will auto-detect Vite and set default build settings
   - Click "Deploy"

4. **Configure (if needed):**
   - Build Command: `npm run build`
   - Install Command: `npm install --legacy-peer-deps`
   - Output Directory: `dist`

5. **Done!** Your app will be live at a URL like: `https://bazar.vercel.app`

## Option 2: Deploy to Netlify

### Steps:

1. **Push to GitHub** (same as above)

2. **Sign up at Netlify:**
   - Go to [netlify.com](https://netlify.com)
   - Click "Sign up" and choose "GitHub"

3. **Create a new site:**
   - Click "New site from Git"
   - Select your repository
   - Click "Deploy"

4. **Configure:**
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Environment: Netlify will auto-detect Vite

5. **Done!** Your app will be live at a URL like: `https://bazar.netlify.app`

## Option 3: Deploy to GitHub Pages

### Steps:

1. Update `vite.config.js`:
   ```js
   export default defineConfig({
     base: '/bazar/',  // Replace with your repo name
     plugins: [react()],
   })
   ```

2. Install gh-pages:
   ```bash
   npm install --save-dev gh-pages
   ```

3. Add to `package.json`:
   ```json
   "scripts": {
     "deploy": "npm run build && gh-pages -d dist"
   }
   ```

4. Deploy:
   ```bash
   npm run deploy
   ```

5. In GitHub repo settings, set GitHub Pages source to "gh-pages" branch

## Domain Setup

To use a custom domain (e.g., `bazar.demo`):

1. **Vercel:** Settings → Domains → Add custom domain
2. **Netlify:** Domain settings → Add custom domain
3. Update your domain's DNS records as instructed

## Environment Variables

If needed in the future:

1. Create `.env.local` in `react-app/`:
   ```
   VITE_API_URL=https://api.bazar.com
   ```

2. Use in code:
   ```js
   const apiUrl = import.meta.env.VITE_API_URL
   ```

3. In Vercel/Netlify: Add environment variables in project settings

## Monitoring & Analytics

### Vercel Analytics:
- Automatically included on Vercel
- Dashboard shows Real Experience Score (Core Web Vitals)

### Custom Analytics (optional):
Add to `src/main.jsx`:
```js
// Google Analytics
import { Google Analytics } from 'your-analytics-lib'

Google Analytics.initialize('GA_TRACKING_ID')
```

## Performance Tips

1. **Enable Gzip:** Both Vercel and Netlify do this automatically
2. **Monitor bundle size:** 
   ```bash
   npm run build -- --analyze
   ```
3. **Cache assets:** Both platforms cache assets automatically
4. **CDN:** Vercel and Netlify use a global CDN automatically

## CI/CD Pipeline

Both Vercel and Netlify automatically:
- Build on every push to `main`
- Run tests (if you add them)
- Deploy on success
- Create preview URLs for pull requests

## Rollback

If something breaks after deployment:

**Vercel:** 
- Deployments page → Select previous version → Promote to production

**Netlify:**
- Deploys page → Select previous build → Publish deploy

## Local Testing Before Deploy

Test the production build locally:

```bash
npm run build
npm run preview
```

Then open `http://localhost:4173/`

---

## Summary

| Platform | Speed | Cost | Custom Domain | Recommended |
|----------|-------|------|---|---|
| **Vercel** | ~30s | Free | Yes | ✅ |
| **Netlify** | ~30s | Free | Yes | ✅ |
| **GitHub Pages** | ~5m | Free | Yes | For simple projects |

**All three options keep your data in localStorage and sessionStorage – no backend required!**
