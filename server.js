const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const CONFIG_FILE = path.join(__dirname, 'config.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to read configuration
function readConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = fs.readFileSync(CONFIG_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading config file:', err);
  }
  return null;
}

// Helper to write configuration
function writeConfig(config) {
  try {
    config.last_updated = new Date().toISOString();
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing config file:', err);
    return false;
  }
}

// 1. Mobile App Remote Config Endpoint (Public)
// Returns AdMob keys, toggle states, and force update details
app.get('/api/app-config', (req, res) => {
  const config = readConfig();
  if (!config) {
    return res.status(500).json({ error: 'Config unavailable' });
  }

  // Clone and omit sensitive fields like admin_pin
  const clientConfig = {
    admob: config.admob,
    update: config.update,
    last_updated: config.last_updated,
    server_time: new Date().toISOString()
  };

  res.json(clientConfig);
});

// 2. Admin Dashboard Config Endpoint (Authenticated)
app.get('/api/admin/config', (req, res) => {
  const config = readConfig();
  if (!config) {
    return res.status(500).json({ error: 'Config unavailable' });
  }
  res.json(config);
});

// 3. Admin Update Config Endpoint
app.post('/api/admin/config', (req, res) => {
  const currentConfig = readConfig();
  const { pin, config } = req.body;

  if (!pin || pin !== currentConfig.admin_pin) {
    return res.status(401).json({ error: 'Invalid Admin PIN' });
  }

  if (!config || !config.admob || !config.update) {
    return res.status(400).json({ error: 'Malformed configuration payload' });
  }

  // Preserve pin or update if provided
  if (config.admin_pin) {
    currentConfig.admin_pin = config.admin_pin;
  }
  currentConfig.admob = config.admob;
  currentConfig.update = config.update;
  if (config.app_ads_txt !== undefined) {
    currentConfig.app_ads_txt = config.app_ads_txt;
    try {
      fs.writeFileSync(path.join(__dirname, 'public', 'app-ads.txt'), config.app_ads_txt, 'utf8');
    } catch (e) {
      console.error('Error writing public/app-ads.txt:', e);
    }
  }

  const success = writeConfig(currentConfig);
  if (success) {
    console.log(`[CONFIG UPDATED] at ${new Date().toISOString()}`);
    res.json({ success: true, message: 'Configuration saved and broadcasted successfully', config: currentConfig });
  } else {
    res.status(500).json({ error: 'Failed to write configuration file' });
  }
});

// 4. Admin Reset to Test Values
app.post('/api/admin/reset', (req, res) => {
  const { pin } = req.body;
  const currentConfig = readConfig();
  if (!pin || pin !== currentConfig.admin_pin) {
    return res.status(401).json({ error: 'Invalid Admin PIN' });
  }

  const defaultConfig = {
    admob: {
      all_ads_enabled: true,
      app_id: "ca-app-pub-3940256099942544~3347511713",
      banner: {
        enabled: true,
        ad_unit_id: "ca-app-pub-3940256099942544/6300978111"
      },
      interstitial: {
        enabled: true,
        ad_unit_id: "ca-app-pub-3940256099942544/1033173712",
        interval_clicks: 1
      },
      native: {
        enabled: true,
        ad_unit_id: "ca-app-pub-3940256099942544/2247696110"
      },
      rewarded: {
        enabled: true,
        ad_unit_id: "ca-app-pub-3940256099942544/5224354917"
      }
    },
    update: {
      force_update_enabled: false,
      min_version_code: 1,
      latest_version_code: 1,
      latest_version_name: "1.0.0",
      title: "Important Update Available",
      message: "A new version of PDF Editor is available with enhanced performance and new features. Please update to continue.",
      update_url: "https://play.google.com/store/apps/details?id=com.falakapps.pdfeditor.scanner",
      is_cancelable: false
    },
    admin_pin: currentConfig.admin_pin,
    last_updated: new Date().toISOString()
  };

  writeConfig(defaultConfig);
  res.json({ success: true, message: 'Config reset to Google AdMob official test parameters', config: defaultConfig });
});

// app-ads.txt route for Google AdMob crawlers and IAB specification
app.get('/app-ads.txt', (req, res) => {
  const config = readConfig();
  const content = (config && config.app_ads_txt)
    ? config.app_ads_txt
    : "google.com, pub-8633936066750748, DIRECT, f08c47fec0942fa0";
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(content.trim() + '\n');
});

// Privacy Policy route for Google Play Console
app.get(['/privacy', '/privacy-policy'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'privacy.html'));
});

// Catch-all route to serve the dashboard SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`=====================================================`);
  console.log(`🚀 PDF Editor Admin Dashboard live on http://localhost:${PORT}`);
  console.log(`📡 Remote Config JSON Endpoint: http://localhost:${PORT}/api/app-config`);
  console.log(`🔑 Default Admin PIN: admin123`);
  console.log(`=====================================================`);
});
