import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CodeExplainer() {
  const [code, setCode] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const outputRef = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!code.trim() || isLoading) return;
    setResponse('');
    setError('');
    setIsLoading(true);
    try {
      const res = await fetch('/api/explain-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.error || 'The AI request failed.');
      }
      if (typeof data.response !== 'string' || !data.response.trim()) {
        throw new Error('The AI returned an empty response. Please try again.');
      }
      setResponse(data.response);
    } catch (err) {
      setError(err.message || 'Could not get an AI response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [response]);

  return (
    <>
      <Navbar />
      <div className="pt-28 min-h-screen flex flex-col items-center justify-start px-4 bg-gradient-to-br from-purple-900 via-black to-blue-900 text-white">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-orange-400 text-transparent bg-clip-text">
          Code Explainer
        </h1>
        <form onSubmit={submit} className="mt-8 w-full max-w-2xl">
          <textarea
            className="w-full p-5 rounded-lg text-white bg-gray-900 border border-purple-500 focus:ring-2 focus:ring-purple-600 min-h-[180px] resize-none shadow-md text-sm"
            placeholder="Paste your code snippet here..."
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <div className="flex justify-center mt-4">
            <button
              type="submit"
              disabled={isLoading || !code.trim()}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition px-6 py-2 text-lg font-semibold rounded-full shadow-md"
            >
              {isLoading ? 'Thinking...' : '💡 Explain Code'}
            </button>
          </div>
        </form>

        {error && (
          <div role="alert" className="mt-4 w-full max-w-2xl text-center text-red-300">
            {error}
          </div>
        )}
        {response && (
          <div
            ref={outputRef}
            className="mt-8 w-full max-w-3xl bg-gray-800 border-l-4 border-purple-500 p-6 rounded-lg shadow-xl text-green-300 whitespace-pre-wrap text-sm animate-fade-in"
          >
            {response}
          </div>
        )}
      </div>
      <Footer />

      <style jsx>{`
        .animate-fade-in {
          animation: fade-in 0.6s ease-in-out both;
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0px);
          }
        }
      `}</style>
    </>
  );
}
