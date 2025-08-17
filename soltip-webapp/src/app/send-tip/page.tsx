import { TipForm } from '@/components/TipForm';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function SendTipPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 py-8">
      <div className="container mx-auto px-4">
        {/* Navigation */}
        <Link 
          href="/"
          className="inline-flex items-center text-white hover:text-yellow-400 transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>

        {/* Content */}
        <div className="max-w-2xl mx-auto">
          <TipForm />
          
          {/* Info Section */}
          <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
            <h3 className="text-lg font-semibold mb-3">How SolTip Works</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>• Enter the recipient's username (no wallet address needed)</li>
              <li>• Choose your tip amount in SOL</li>
              <li>• Add a personal message (optional)</li>
              <li>• Send instantly on Solana blockchain</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
