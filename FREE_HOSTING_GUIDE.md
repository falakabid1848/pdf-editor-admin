# 100% Free Hosting Guide for PDF Editor Admin Panel

This guide shows you how to host the Admin Dashboard completely free (24/7 with permanent HTTPS) so your Android application can fetch AdMob IDs and force updates worldwide.

---

### Option 1: Render.com (Recommended - Best for Node.js 24/7) ⭐

**Render** gives you a free 24/7 web service with automated HTTPS (`https://your-panel.onrender.com`).

#### Steps:
1. Create a free account at [render.com](https://render.com).
2. Create a new GitHub repository (e.g. `pdf-editor-admin`) and push the contents of `admin-dashboard/`:
   ```bash
   cd /Users/abidkt/.gemini/antigravity/scratch/pdf-toolbox/admin-dashboard
   git init
   git add .
   git commit -m "Initial commit for admin dashboard"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/pdf-editor-admin.git
   git push -u origin main
   ```
3. In Render Dashboard, click **New +** -> **Web Service**.
4. Connect your GitHub repository.
5. Settings:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: `Free` ($0/mo)
6. Click **Deploy Web Service**.
7. In ~60 seconds, Render will generate your permanent URL:
   `https://pdf-editor-admin.onrender.com`

---

### Option 2: Glitch.com (No Git / Instant In-Browser Setup) ⚡

If you don't want to use Git or GitHub:
1. Open [glitch.com](https://glitch.com) and click **"New Project"** -> **"glitch-hello-node"**.
2. Replace the contents of:
   - `package.json` with `admin-dashboard/package.json`
   - `server.js` with `admin-dashboard/server.js`
   - `config.json` with `admin-dashboard/config.json`
   - Upload `public/index.html` and `public/app_logo.png`
3. Click **Share** -> your project is immediately live at:
   `https://<your-project-name>.glitch.me`

---

### Option 3: Instant Live Tunnel (Active Right Now)

Your local panel is currently live over a secure HTTPS tunnel at:
👉 **`https://pdf-editor-panel.loca.lt`**

*(Note: Tunnel works while your computer is running. Use Option 1 or Option 2 for 24/7 cloud hosting).*

---

### Connecting Your Hosted URL to the Android App

Once you have your free URL (e.g., `https://pdf-editor-admin.onrender.com`), simply update `endpointUrl` in:
[`app/src/main/kotlin/com/example/pdftoolbox/config/RemoteConfigManager.kt`](file:///Users/abidkt/.gemini/antigravity/scratch/pdf-toolbox/app/src/main/kotlin/com/example/pdftoolbox/config/RemoteConfigManager.kt):

```kotlin
object RemoteConfigManager {
    // Replace with your free cloud URL:
    var endpointUrl: String = "https://pdf-editor-admin.onrender.com/api/app-config"
    ...
```
Then re-generate your release bundle (`./gradlew bundleRelease`).
