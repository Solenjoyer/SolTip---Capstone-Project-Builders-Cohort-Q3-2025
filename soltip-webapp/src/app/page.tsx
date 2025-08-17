import Link from 'next/link';
import { ArrowRight, Zap, Shield, Smartphone } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Zap className="h-8 w-8 text-yellow-400" />
            <span className="text-2xl font-bold text-white">SolTip</span>
          </div>
          <div className="space-x-4">
            <Link href="/send-tip" className="text-white hover:text-yellow-400 transition-colors">
              Send Tip
            </Link>
            <Link href="/dashboard" className="text-white hover:text-yellow-400 transition-colors">
              Dashboard
            </Link>
            <Link href="/profile" className="text-white hover:text-yellow-400 transition-colors">
              Profile
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            <span className="text-yellow-400">Seamless</span> Tipping
            <br />on Solana
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Send tips instantly with just a username.
            No complex wallet setup, just your identifier.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/send-tip"
              className="bg-yellow-400 text-black px-8 py-4 rounded-lg font-semibold text-lg hover:bg-yellow-300 transition-colors flex items-center justify-center"
            >
              Start Tipping
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link 
              href="/dashboard"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-black transition-colors"
            >
              View Dashboard
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="text-center p-6">
            <Zap className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Lightning Fast</h3>
            <p className="text-gray-300">
              Instant transactions on Solana blockchain
            </p>
          </div>
          <div className="text-center p-6">
            <Shield className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Secure</h3>
            <p className="text-gray-300">
              Blockchain security without compromising user experience
            </p>
          </div>
          <div className="text-center p-6">
            <Smartphone className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Mobile-First</h3>
            <p className="text-gray-300">
              Optimized for Solana Saga and Seeker devices
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-white/10 backdrop-blur-sm rounded-2xl p-8">
          <h2 className="text-3xl font-bold text-white text-center mb-8">
            Powered by Proven Technology
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-yellow-400">12/12</div>
              <div className="text-white">Tests Passing</div>
              <div className="text-gray-300 text-sm">Devnet Validated</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-400">3</div>
              <div className="text-white">Smart Programs</div>
              <div className="text-gray-300 text-sm">Analytics • Tipping • Registry</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-yellow-400">⚡</div>
              <div className="text-white">Solana Speed</div>
              <div className="text-gray-300 text-sm">Sub-second finality</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center mt-20 text-white/60">
          <p>Capstone Project - Decentralized Tipping System on Solana</p>
          <p className="mt-2">Technical Foundation: 12/12 tests passing on devnet ✅</p>
        </footer>
      </main>
    </div>
  );
}
