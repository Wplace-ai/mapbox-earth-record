import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { 
  Video, 
  Globe, 
  Zap, 
  Download,
  Camera,
  Monitor,
  Play,
  Sparkles,
  MapPin,
  ExternalLink,
  Github
} from 'lucide-react';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Navigation */}
      <nav className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Globe className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Mapbox Earth Recorder</h1>
              <p className="text-xs text-blue-200">Open Source by <a href="https://wplace.ai" target="_blank" rel="noopener noreferrer" className="hover:text-white underline">Wplace.ai</a></p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="https://wplace.ai" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="border-white/20 bg-transparent hover:bg-white hover:text-gray-900" style={{color: 'white', backgroundColor: 'transparent'}}>
                <ExternalLink className="h-4 w-4 mr-2" />
                Visit Wplace.ai
              </Button>
            </a>
            <Link href="/studio">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Play className="h-4 w-4 mr-2" />
                Launch Studio
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center mb-8">
            <div className="p-4 bg-blue-600/20 rounded-full">
              <Video className="h-16 w-16 text-blue-400" />
            </div>
          </div>
          
          <h2 className="text-5xl font-bold text-white mb-6">
            Record Amazing
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              {' '}Earth Zoom{' '}
            </span>
            Animations
          </h2>
          
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Open source Earth zoom recording tool from <a href="https://wplace.ai" target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:text-blue-200 underline">Wplace.ai</a>. 
            Create professional videos showcasing locations, travel routes, and geographic stories with smooth zoom animations.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/studio">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 w-full sm:w-auto">
                <Sparkles className="h-5 w-5 mr-2" />
                Start Recording
              </Button>
            </Link>
            <a href="https://wplace.ai" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="lg" className="border-white/20 bg-transparent hover:bg-white hover:text-gray-900 w-full sm:w-auto" style={{color: 'white', backgroundColor: 'transparent'}}>
                <MapPin className="h-5 w-5 mr-2" />
                Explore Wplace.ai
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Wplace.ai Integration Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto">
          <div className="p-8 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-2xl backdrop-blur border border-white/10">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-purple-600/20 rounded-lg">
                  <MapPin className="h-8 w-8 text-purple-400" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Powered by Wplace.ai</h3>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                This open source Earth recording tool is part of the <a href="https://wplace.ai" target="_blank" rel="noopener noreferrer" className="text-purple-300 hover:text-purple-200 underline">Wplace.ai</a> ecosystem - 
                a platform for discovering and sharing location-based content with AI-powered insights.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-4 bg-white/5 rounded-lg">
                <h4 className="font-semibold text-white mb-2">🗺️ Location Discovery</h4>
                <p className="text-gray-400 text-sm">
                  Search any location and get AI-curated information about food, hotels, attractions, and local history.
                </p>
              </div>
              
              <div className="p-4 bg-white/5 rounded-lg">
                <h4 className="font-semibold text-white mb-2">📍 Interactive Pins</h4>
                <p className="text-gray-400 text-sm">
                  Pin your own media content to locations and discover what others have shared around the world.
                </p>
              </div>
              
              <div className="p-4 bg-white/5 rounded-lg">
                <h4 className="font-semibold text-white mb-2">🎬 Video Recording</h4>
                <p className="text-gray-400 text-sm">
                  Create stunning Earth zoom videos to showcase your favorite locations and travel stories.
                </p>
              </div>
              
              <div className="p-4 bg-white/5 rounded-lg">
                <h4 className="font-semibold text-white mb-2">🤖 AI Integration</h4>
                <p className="text-gray-400 text-sm">
                  Get intelligent summaries and recommendations for any location using advanced AI technology.
                </p>
              </div>
            </div>
            
            <div className="text-center mt-8">
              <a href="https://wplace.ai" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-purple-600 hover:bg-purple-700">
                  <Globe className="h-5 w-5 mr-2" />
                  Explore the Full Platform
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-white mb-4">Powerful Features</h3>
          <p className="text-gray-400 text-lg">Everything you need to create professional Earth zoom videos</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="p-6 bg-white/5 backdrop-blur border border-white/10 rounded-xl">
            <div className="p-3 bg-blue-600/20 rounded-lg w-fit mb-4">
              <Camera className="h-6 w-6 text-blue-400" />
            </div>
            <h4 className="text-xl font-semibold text-white mb-2">Multiple Recording Modes</h4>
            <p className="text-gray-400">
              Canvas recording for pure map content or screen capture for complete interface recording with audio support.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-6 bg-white/5 backdrop-blur border border-white/10 rounded-xl">
            <div className="p-3 bg-purple-600/20 rounded-lg w-fit mb-4">
              <Globe className="h-6 w-6 text-purple-400" />
            </div>
            <h4 className="text-xl font-semibold text-white mb-2">World Tour Presets</h4>
            <p className="text-gray-400">
              Pre-built animation sequences featuring world capitals, natural wonders, and famous landmarks.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-6 bg-white/5 backdrop-blur border border-white/10 rounded-xl">
            <div className="p-3 bg-green-600/20 rounded-lg w-fit mb-4">
              <Zap className="h-6 w-6 text-green-400" />
            </div>
            <h4 className="text-xl font-semibold text-white mb-2">High Performance</h4>
            <p className="text-gray-400">
              Optimized recording engine with support for 4K quality, 60fps frame rates, and efficient compression.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="p-6 bg-white/5 backdrop-blur border border-white/10 rounded-xl">
            <div className="p-3 bg-orange-600/20 rounded-lg w-fit mb-4">
              <Download className="h-6 w-6 text-orange-400" />
            </div>
            <h4 className="text-xl font-semibold text-white mb-2">Instant Export</h4>
            <p className="text-gray-400">
              Download your recordings immediately as WebM files. No server uploads or waiting times required.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="p-6 bg-white/5 backdrop-blur border border-white/10 rounded-xl">
            <div className="p-3 bg-red-600/20 rounded-lg w-fit mb-4">
              <Monitor className="h-6 w-6 text-red-400" />
            </div>
            <h4 className="text-xl font-semibold text-white mb-2">Browser Native</h4>
            <p className="text-gray-400">
              No software installation needed. Works directly in modern browsers using native MediaRecorder API.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="p-6 bg-white/5 backdrop-blur border border-white/10 rounded-xl">
            <div className="p-3 bg-yellow-600/20 rounded-lg w-fit mb-4">
              <Sparkles className="h-6 w-6 text-yellow-400" />
            </div>
            <h4 className="text-xl font-semibold text-white mb-2">Open Source</h4>
            <p className="text-gray-400">
              Completely open source and free to use. Built with Next.js, TypeScript, and Mapbox GL JS.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-white mb-4">How It Works</h3>
          <p className="text-gray-400 text-lg">Simple steps to create your Earth zoom videos</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="p-4 bg-blue-600 rounded-full w-fit mx-auto mb-4">
              <span className="text-2xl font-bold text-white">1</span>
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">Choose Your Mode</h4>
            <p className="text-gray-400">
              Select manual recording for free navigation or choose from our world tour presets.
            </p>
          </div>

          <div className="text-center">
            <div className="p-4 bg-purple-600 rounded-full w-fit mx-auto mb-4">
              <span className="text-2xl font-bold text-white">2</span>
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">Configure Settings</h4>
            <p className="text-gray-400">
              Adjust video quality, frame rate, duration, and choose between canvas or screen recording.
            </p>
          </div>

          <div className="text-center">
            <div className="p-4 bg-green-600 rounded-full w-fit mx-auto mb-4">
              <span className="text-2xl font-bold text-white">3</span>
            </div>
            <h4 className="text-lg font-semibold text-white mb-2">Record & Export</h4>
            <p className="text-gray-400">
              Hit record and navigate the Earth. Your video will be ready for download immediately.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="p-12 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl backdrop-blur border border-white/10">
          <h3 className="text-3xl font-bold text-white mb-4">Ready to Start Recording?</h3>
          <p className="text-gray-300 mb-8 text-lg">
            Launch the studio and create your first Earth zoom video in minutes.
          </p>
          <Link href="/studio">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              <Play className="h-5 w-5 mr-2" />
              Launch Studio Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="p-1 bg-blue-600 rounded">
                <Globe className="h-4 w-4 text-white" />
              </div>
              <span className="text-white font-medium">Mapbox Earth Recorder</span>
            </div>
            <div className="flex items-center gap-4 text-gray-400 text-sm">
              <span>Open Source by <a href="https://wplace.ai" target="_blank" rel="noopener noreferrer" className="text-blue-300 hover:text-blue-200 underline">Wplace.ai</a></span>
              <span>•</span>
              <span>Powered by Mapbox GL JS</span>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}