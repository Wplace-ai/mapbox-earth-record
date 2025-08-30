# Deployment Guide for Mapbox Submission

## 🚀 Quick Deployment Options

### Option 1: Vercel (Recommended)

1. **Connect to Vercel**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy from project root
   vercel
   ```

2. **Environment Variables**
   - Set `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` in Vercel dashboard
   - Set `NEXT_PUBLIC_SITE_URL` to your domain

3. **Custom Domain**
   - Add `demo.wplace.ai` in Vercel domains
   - Update DNS records

### Option 2: Netlify

1. **Build Command**: `npm run build`
2. **Publish Directory**: `.next`
3. **Environment Variables**:
   - `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`
   - `NEXT_PUBLIC_SITE_URL`

### Option 3: GitHub Pages (HTML Version)

1. **Enable GitHub Pages**
   - Go to repository Settings > Pages
   - Select source: Deploy from a branch
   - Choose `main` branch, `html-version` folder

2. **Access URL**
   - https://yourusername.github.io/mapbox-earth-recorder

## 📝 Pre-Deployment Checklist

### ✅ Code Quality
- [x] All sensitive data in environment variables
- [x] Clean, production-ready code
- [x] Comprehensive documentation
- [x] Working examples and demos

### ✅ Mapbox Integration
- [x] API token properly configured
- [x] Map loads correctly
- [x] All features functional
- [x] No API key exposed in frontend

### ✅ User Experience  
- [x] Responsive design
- [x] Loading states
- [x] Error handling
- [x] Clear instructions

### ✅ SEO & Marketing
- [x] Proper meta tags
- [x] Open Graph images
- [x] Wplace.ai branding integrated
- [x] External links configured

## 🔗 Post-Deployment URLs

Update these URLs after deployment:

1. **MAPBOX_SUBMISSION.md**
   - Replace `https://demo.wplace.ai/mapbox-earth-recorder`
   - Update with actual deployment URL

2. **PR_TEMPLATES.md**  
   - Update all demo URLs
   - Replace placeholder links

3. **README.md**
   - Add live demo link
   - Update deployment instructions

## 📊 Analytics Tracking (Optional)

Add Google Analytics or similar to track:
- Demo usage
- Geographic distribution  
- Popular features
- Conversion to wplace.ai

```javascript
// Add to app/layout.tsx
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        {/* Google Analytics */}
        <script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
        <script dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'GA_MEASUREMENT_ID');
          `,
        }}></script>
      </head>
      <body>{children}</body>
    </html>
  )
}
```

## 🎯 Success Metrics

Track these metrics post-submission:

- **External Traffic**: Visitors from Mapbox community
- **GitHub Activity**: Stars, forks, issues
- **Wplace.ai Referrals**: Click-through from project  
- **Community Engagement**: Discord mentions, Twitter shares

---

Ready for deployment! 🚀