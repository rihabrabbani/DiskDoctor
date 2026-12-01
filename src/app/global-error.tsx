'use client';

import Link from 'next/link';

// No framer-motion here: Next loads global-error's code on every page, so an animation library in this
// file adds ~40 KB of JavaScript to every first visit (ad landing pages included).

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body style={{ colorScheme: 'light' }} className="min-h-screen bg-white text-[#111827] flex items-center justify-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] mb-4">
              Something went wrong
            </h1>
            
            <p className="text-lg text-[#4b5563] mb-8">
              We encountered an unexpected error. Please try again.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={reset}
                className="px-6 py-3 bg-[#b92d1a] text-white rounded-lg font-semibold hover:bg-[#8a2213]"
              >
                Try Again
              </button>
              
              <Link 
                href="/"
                className="px-6 py-3 bg-white border border-[#d9dde3] rounded-lg text-[#111827] font-semibold hover:border-[#111827] text-center block"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
