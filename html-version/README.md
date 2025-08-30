# 🌍 Mapbox Earth Recorder - HTML Version

Pure HTML/CSS/JavaScript implementation of the Mapbox Earth Recorder by [Wplace.ai](https://wplace.ai). Create stunning Earth zoom videos without any build tools or framework dependencies.

**🔗 Part of the [Wplace.ai](https://wplace.ai) ecosystem** - A platform for discovering and sharing location-based content with AI-powered insights.

## 🚀 Features

- **Pure Web Technologies**: Built with HTML, CSS, and JavaScript - no build step required
- **Multiple Recording Modes**: Canvas recording for map-only content or screen capture for full interface
- **World Tour Presets**: Pre-built animation sequences through famous locations
- **High-Quality Video**: Support for up to 4K resolution and 60 FPS recording
- **Browser Native**: Uses MediaRecorder API for instant video generation
- **Responsive Design**: Works on desktop and mobile devices

## 📋 Prerequisites

1. **Mapbox Access Token**: Get one from [Mapbox Account Page](https://account.mapbox.com/access-tokens/)
2. **Modern Browser**: Chrome 72+, Firefox 65+, Safari 14+, or Edge 79+
3. **HTTPS**: Required for screen recording (use local HTTPS or deploy to HTTPS host)

## 🛠️ Setup Instructions

### Method 1: Direct File Access
1. Download or clone this `html-version` folder
2. Open `index.html` in your browser
3. Your Mapbox token is already configured (or enter a custom one if prompted)
4. Click "Launch Studio" to start recording

### Method 2: Local Server (Recommended)
```bash
# Using Python
python -m http.server 8000
# Then visit: http://localhost:8000

# Using Node.js
npx serve .
# Then visit: http://localhost:3000

# Using PHP
php -S localhost:8000
# Then visit: http://localhost:8000
```

### Method 3: Set Token in Code
Add your token directly to `js/mapbox-setup.js`:
```javascript
// Add this line at the top of mapbox-setup.js
const MAPBOX_ACCESS_TOKEN = 'your_token_here';
```

## 📁 File Structure

```
html-version/
├── index.html              # Homepage
├── studio.html             # Recording studio
├── README.md               # This file
├── css/
│   ├── main.css            # Main styles
│   └── components.css      # Component styles
└── js/
    ├── presets.js          # Animation presets
    ├── animation-manager.js # Animation control
    ├── video-recorder.js   # Recording functionality
    ├── mapbox-setup.js     # Map initialization
    └── ui-controller.js    # UI interactions
```

## 🎮 How to Use

### Basic Recording
1. Open `studio.html` in your browser
2. Click the "Earth Zoom Recorder" button in the top-left
3. Choose your recording settings:
   - **Canvas**: Records map only (higher quality)
   - **Screen**: Records entire screen (captures UI)
4. Set quality, frame rate, and duration
5. Click "Start Recording" and navigate the Earth
6. Click "Stop Recording" when done
7. Download your video file

### World Tour Mode
1. In the recorder panel, click "Tour" mode
2. Select a preset from the dropdown:
   - Classic World Tour (8 cities)
   - Natural Wonders (8 locations)
   - Space to Earth (zoom sequence)
   - Asian Capitals (9 cities)
   - Mediterranean Coast (10 locations)
   - Modern Skylines (8 cities)
3. Click "Start Tour" to record automatically

### Recording Settings
- **Quality**: Low (1Mbps), Medium (2.5Mbps), High (5Mbps)
- **Frame Rate**: 24, 30, or 60 FPS
- **Duration**: 5s, 10s, 15s, or Manual stop
- **Audio**: Include system audio (screen mode only)

## 🔧 Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Canvas Recording | ✅ 72+ | ✅ 65+ | ✅ 14+ | ✅ 79+ |
| Screen Recording | ✅ 72+ | ✅ 66+ | ✅ 13+ | ✅ 79+ |
| Audio Recording | ✅ 72+ | ✅ 66+ | ❌ | ✅ 79+ |

## 🚨 Common Issues

### "Mapbox token not found"
- Add your token using one of the setup methods above
- Check that the token has the necessary scopes

### "Recording not supported"
- Ensure you're using a modern browser
- For screen recording, use HTTPS (required by browsers)
- Check browser permissions for media access

### "Map failed to load"
- Verify your Mapbox token is valid
- Check internet connection
- Look for console errors (F12 → Console)

### Videos not playing
- Some older browsers may not support WebM format
- Try viewing in Chrome or Firefox
- Convert to MP4 using online tools if needed

## 🎨 Customization

### Adding Custom Presets
Edit `js/presets.js` and add new presets to `BUILTIN_PRESETS`:

```javascript
new AnimationPreset(
    'my-custom-tour',
    'My Custom Tour',
    'A tour of my favorite places',
    30, // duration in seconds
    'world-tour',
    'easy',
    [
        new WorldTourStop('Location 1', [lng, lat], zoom, duration),
        new WorldTourStop('Location 2', [lng, lat], zoom, duration),
        // Add more stops...
    ]
)
```

### Styling
- Edit `css/main.css` for overall styling
- Edit `css/components.css` for UI components
- Use CSS custom properties (variables) for consistent theming

### Map Styles
Change the map style in `js/mapbox-setup.js`:
```javascript
const MAP_CONFIG = {
    style: 'mapbox://styles/mapbox/satellite-v9', // or your custom style
    // ... other config
};
```

## 📱 Mobile Support

The interface is responsive and works on mobile devices, but:
- Screen recording may not be available on mobile browsers
- Canvas recording works on most mobile browsers
- Touch gestures are supported for map navigation

## 🔒 Privacy & Security

- All recording happens locally in your browser
- No data is sent to external servers
- Videos are generated and stored locally
- Mapbox token is only used for map tiles

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support

If you encounter issues:
1. Check the browser console for errors (F12 → Console)
2. Verify your Mapbox token is valid
3. Ensure you're using HTTPS for screen recording
4. Try a different browser

For more help, check the original NextJS version or create an issue on GitHub.

## 🎨 Style Matching

The HTML version has been carefully styled to match the NextJS version:

- **Panel Design**: Same 320px width with backdrop blur effect
- **Color System**: Uses shadcn/ui HSL color values for consistency  
- **Button Styles**: Matches exact button variants and sizes
- **Form Controls**: Identical input styling and focus states
- **Typography**: Same font weights, sizes, and spacing

Test the styles with: `style-test.html`

## 🌎 About Wplace.ai

This HTML Earth Zoom Recorder is part of the **[Wplace.ai](https://wplace.ai)** platform ecosystem. Wplace.ai offers:

- **🗺️ Location Discovery**: Search any location and get AI-curated information about food, hotels, attractions, and local history
- **📍 Interactive Pins**: Pin your own media content to locations and discover what others have shared around the world  
- **🎬 Video Recording**: Create stunning Earth zoom videos to showcase your favorite locations and travel stories
- **🤖 AI Integration**: Get intelligent summaries and recommendations for any location using advanced AI technology

**Visit [Wplace.ai](https://wplace.ai) to explore the full platform and discover amazing places around the world!**

## 🙏 Acknowledgments

- [Wplace.ai](https://wplace.ai) for sponsoring this open source project
- Built with [Mapbox GL JS](https://docs.mapbox.com/mapbox-gl-js/)
- Icons by [Lucide](https://lucide.dev/)
- UI components inspired by [shadcn/ui](https://ui.shadcn.com/)
- Inspired by Google Earth's cinematography features