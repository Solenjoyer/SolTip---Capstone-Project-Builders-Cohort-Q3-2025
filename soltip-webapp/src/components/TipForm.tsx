'use client';

import { useState } from 'react';
import { Send, User, DollarSign, MessageSquare, CheckCircle, AlertCircle } from 'lucide-react';
import { TipFormData } from '@/types';
import { VALIDATION_RULES } from '@/lib/constants';

export function TipForm() {
  const [formData, setFormData] = useState<TipFormData>({
    username: '',
    amount: 0.01,
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      // Validation
      if (formData.amount < VALIDATION_RULES.MIN_TIP_AMOUNT) {
        throw new Error(`Minimum tip amount is ${VALIDATION_RULES.MIN_TIP_AMOUNT} SOL`);
      }
      
      if (formData.username.length < VALIDATION_RULES.USERNAME_MIN_LENGTH) {
        throw new Error(`Username must be at least ${VALIDATION_RULES.USERNAME_MIN_LENGTH} characters`);
      }

      // Simulation for now (blockchain integration later)
      console.log('Sending tip:', formData);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate random success/failure for demo
      if (Math.random() > 0.1) { // 90% success rate
        setSuccess(true);
        setFormData({ username: '', amount: 0.01, message: '' });
        setTimeout(() => setSuccess(false), 3000);
      } else {
        throw new Error('Transaction failed. Please try again.');
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setLoading(false);
    }
  };

  const isValid = formData.username.length >= VALIDATION_RULES.USERNAME_MIN_LENGTH && 
                  formData.amount >= VALIDATION_RULES.MIN_TIP_AMOUNT &&
                  formData.amount <= VALIDATION_RULES.MAX_TIP_AMOUNT;

  const estimatedUSD = (formData.amount * 130).toFixed(2); // Rough SOL to USD estimate

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-2xl p-8">
      <div className="text-center mb-6">
        <div className="bg-purple-100 rounded-full p-3 inline-block mb-4">
          <Send className="h-8 w-8 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Send a Tip</h2>
        <p className="text-gray-600">Support your favorite creators with SOL</p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center">
          <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
          <p className="text-green-800 font-medium">
            🎉 Tip sent successfully!
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center">
          <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
          <p className="text-red-800 font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <User className="inline h-4 w-4 mr-1" />
            Recipient Username
          </label>
          <input
            type="text"
            value={formData.username}
            onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors text-gray-900 placeholder-gray-500 disabled:bg-gray-50 disabled:text-gray-500"
            placeholder="@username"
            required
            minLength={VALIDATION_RULES.USERNAME_MIN_LENGTH}
            maxLength={VALIDATION_RULES.USERNAME_MAX_LENGTH}
            disabled={loading}
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <DollarSign className="inline h-4 w-4 mr-1" />
            Amount (SOL)
          </label>
          <input
            type="number"
            step="0.001"
            value={formData.amount}
            onChange={(e) => setFormData(prev => ({ ...prev, amount: Number(e.target.value) }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors text-gray-900 placeholder-gray-500 disabled:bg-gray-50 disabled:text-gray-500"
            placeholder="0.01"
            min={VALIDATION_RULES.MIN_TIP_AMOUNT}
            max={VALIDATION_RULES.MAX_TIP_AMOUNT}
            required
            disabled={loading}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Min: {VALIDATION_RULES.MIN_TIP_AMOUNT} SOL</span>
            <span>≈ ${estimatedUSD} USD</span>
          </div>
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MessageSquare className="inline h-4 w-4 mr-1" />
            Message (optional)
          </label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors resize-none text-gray-900 placeholder-gray-500 disabled:bg-gray-50 disabled:text-gray-500"
            placeholder="Thanks for your amazing work! 🚀"
            rows={3}
            maxLength={VALIDATION_RULES.MESSAGE_MAX_LENGTH}
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-1">
            {formData.message.length}/{VALIDATION_RULES.MESSAGE_MAX_LENGTH} characters
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isValid || loading}
          className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold text-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Sending Tip...
            </>
          ) : (
            <>
              <Send className="h-5 w-5 mr-2" />
              Send Tip
            </>
          )}
        </button>
      </form>

      {/* Quick Amount Buttons */}
      <div className="mt-6">
        <p className="text-sm text-gray-700 mb-3">Quick amounts:</p>
        <div className="flex gap-2">
          {[0.01, 0.05, 0.1, 0.5].map((quickAmount) => (
            <button
              key={quickAmount}
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, amount: quickAmount }))}
              disabled={loading}
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 text-gray-700"
            >
              {quickAmount} SOL
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
