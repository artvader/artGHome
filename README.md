# artGHome

A personalized homepage similar to iGoogle/igHome, powered by news APIs. Built with Vue 3 and Tailwind CSS 3, fully client-side with no database required.

## Features

- 📰 **News Widgets** - Get the latest news from multiple sources (NewsAPI, The Guardian, NewsData.io)
- 🌤️ **Weather Widget** - Check current weather conditions for any location
- 🕐 **Clock Widget** - Display time with timezone support
- 🎨 **Customizable Layout** - Drag and drop widgets, customize their settings
- 💾 **Client-Side Storage** - All settings saved locally in your browser
- 🎯 **No Backend Required** - Fully client-based application

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/artGHome.git
cd artGHome
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory and add your API keys (optional - app works with mock data if keys are not provided):
```env
# Recommended News APIs (Free)
VITE_GNEWS_API_KEY=your_gnews_key
VITE_MEDIASTACK_API_KEY=your_mediastack_key

# Alternative News APIs
VITE_NEWS_API_KEY=your_newsapi_key
VITE_GUARDIAN_API_KEY=your_guardian_key
VITE_NEWS_DATA_API_KEY=your_newsdata_key

# Weather API
VITE_OPENWEATHER_API_KEY=your_openweather_key
```

### Getting API Keys

**Recommended News APIs (Best for Tech, Comics, Sci-Fi, Gadgets, Taiwan, Philippines):**
- **GNews API**: Free tier available at [gnews.io](https://gnews.io/) - Great for tech news, world news, and country-specific news
- **mediastack**: Free tier available at [mediastack.com](https://mediastack.com/) - Excellent for Taiwan (tw) and Philippines (ph) news

**Alternative News APIs:**
- **NewsAPI**: Get a free key at [newsapi.org](https://newsapi.org/)
- **The Guardian**: Get a free key at [open-platform.theguardian.com](https://open-platform.theguardian.com/)
- **NewsData.io**: Get a free key at [newsdata.io](https://newsdata.io/)

**Weather APIs (No API Key Required!):**
- **wttr.in** (Default) - Works immediately, no API key needed, CORS-friendly
- **Open-Meteo** - Free, no API key required, open-source

**Optional Weather APIs (Require API Keys):**
- **WeatherAPI.com**: Get a free key at [weatherapi.com](https://www.weatherapi.com/)
- **OpenWeather**: Get a free key at [openweathermap.org](https://openweathermap.org/)

**Note**: For Comics and Sci-Fi news, the app uses query-based searches. You can enter "comics", "science fiction", "scifi", or "gadgets" in the search query field for best results.

### Usage

1. Start the development server:
```bash
npm run dev
```

2. Open your browser and navigate to `http://localhost:5173`

3. Click "Add Widget" to add your first widget

4. Customize your homepage by adding, removing, and configuring widgets

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready to be deployed to any static hosting service.

## Project Structure

```
artGHome/
├── src/
│   ├── components/
│   │   ├── widgets/          # Widget components
│   │   └── widget-configs/    # Widget configuration components
│   ├── services/              # API service functions
│   ├── stores/                # State management
│   ├── App.vue               # Main app component
│   ├── main.js               # App entry point
│   └── style.css             # Global styles
├── index.html
├── package.json
└── vite.config.js
```

## Technologies Used

- **Vue 3** - Progressive JavaScript framework
- **Tailwind CSS 3** - Utility-first CSS framework
- **Vite** - Next-generation frontend tooling
- **Axios** - HTTP client for API requests
- **LocalStorage** - Client-side data persistence

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

