import React, { useState, useEffect, useRef } from 'react';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { createApiUrl } from '../api.config';

interface PaymentProcessingProps {
  onComplete: (success: boolean, plan?: string, credits?: number, maxCredits?: number) => void;
}

const PaymentProcessing: React.FC<PaymentProcessingProps> = ({ onComplete }) => {
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');
  const [message, setMessage] = useState('Processing your payment...');
  const [attempt, setAttempt] = useState(0);
  const [userData, setUserData] = useState<any>(null);
  const hasStarted = useRef(false); // Prevent duplicate verification
  const hasCompleted = useRef(false); // Prevent duplicate completion

  console.log('🎬 PaymentProcessing component mounted!');
  console.log('📍 Current URL:', window.location.href);

  useEffect(() => {
    console.log('⚡ PaymentProcessing useEffect triggered');
    
    // Prevent multiple executions
    if (hasStarted.current) {
      console.log('⚠️ Verification already started, skipping duplicate');
      return;
    }
    hasStarted.current = true;
    
    const verifyPayment = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const checkoutId = urlParams.get('id') || urlParams.get('checkoutId');
      const resourcePath = urlParams.get('resourcePath');

      console.log('💳 Payment Processing - URL params:', { checkoutId, resourcePath, fullUrl: window.location.href });

      // Also check localStorage for active checkout
      const activeCheckout = localStorage.getItem('active_payment_checkout');
      const finalCheckoutId = checkoutId || activeCheckout;

      // Validate that we have a valid HyperPay redirect
      // Must have either URL parameter OR localStorage checkout
      if (!finalCheckoutId) {
        console.warn('❌ No valid payment session - redirecting to dashboard');
        setStatus('failed');
        setMessage('No active payment session found.');
        setTimeout(() => onComplete(false), 2000);
        return;
      }

      // Check if this is a direct navigation (not from HyperPay redirect)
      // If no URL params AND no recent checkout, likely invalid access
      if (!checkoutId && !resourcePath && activeCheckout) {
        const checkoutTimestamp = localStorage.getItem('active_payment_checkout_time');
        const now = Date.now();
        const fiveMinutes = 5 * 60 * 1000;
        
        if (!checkoutTimestamp || (now - parseInt(checkoutTimestamp)) > fiveMinutes) {
          console.warn('❌ Checkout session expired - redirecting to dashboard');
          localStorage.removeItem('active_payment_checkout');
          localStorage.removeItem('active_payment_checkout_time');
          setStatus('failed');
          setMessage('Payment session expired. Please try again.');
          setTimeout(() => onComplete(false), 2000);
          return;
        }
      }

      console.log('✅ Valid payment session detected, starting verification for:', finalCheckoutId);

      console.log('🔄 Starting payment verification for:', finalCheckoutId);

      const maxAttempts = 12; // 12 attempts * 3 seconds = 36 seconds total
      let currentAttempt = 0;

      const pollVerification = async () => {
        while (currentAttempt < maxAttempts) {
          currentAttempt++;
          setAttempt(currentAttempt);

          // Always wait before checking (give HyperPay time to process)
          const delay = currentAttempt === 1 ? 2000 : 3000; // 2s first, then 3s
          if (delay > 0) {
            console.log(`⏳ Waiting ${delay / 1000}s before attempt ${currentAttempt}/${maxAttempts}...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }

          console.log(`🔄 Verification attempt ${currentAttempt}/${maxAttempts}...`);
          setMessage(`Verifying your payment... (${currentAttempt}/${maxAttempts})`);

          try {
            const authData = JSON.parse(localStorage.getItem('posteds_auth') || '{}');
            const response = await fetch(createApiUrl(`/api/payment/verify/${finalCheckoutId}`), {
              headers: { 'Authorization': `Bearer ${authData.token}` }
            });

            const data = await response.json();
            console.log(`Attempt ${currentAttempt} result:`, data);

            if (data.success) {
              // Payment successful!
              console.log('✅ Payment verified successfully!');
              
              // Prevent duplicate success handling
              if (hasCompleted.current) {
                console.log('⚠️ Success already processed, skipping duplicate');
                return;
              }
              hasCompleted.current = true;
              
              setStatus('success');
              setMessage(`Successfully upgraded to ${data.user.plan.toUpperCase()} plan! 🎉`);
              setUserData(data.user);

              // Update localStorage
              const updatedAuthData = {
                ...authData,
                plan: data.user.plan,
                credits: data.user.credits,
                maxCredits: data.user.maxCredits,
                userId: data.user.id
              };
              localStorage.setItem('posteds_auth', JSON.stringify(updatedAuthData));
              localStorage.removeItem('active_payment_checkout');

              // Redirect to dashboard after 3 seconds
              setTimeout(() => {
                onComplete(true, data.user.plan, data.user.credits, data.user.maxCredits);
              }, 3000);
              return;
            }

            // Check if it's a real error (not just "payment not ready yet")
            const errorMessage = data.error || data.message || '';
            if (!errorMessage.includes('invalid or missing parameter')) {
              // Real error - stop polling
              console.log('❌ Payment verification failed:', errorMessage);
              setStatus('failed');
              setMessage(errorMessage || 'Payment verification failed. Please contact support.');
              localStorage.removeItem('active_payment_checkout');
              
              setTimeout(() => onComplete(false), 5000);
              return;
            }

            // "invalid parameter" means payment not ready yet - keep polling
            console.log('⏳ Payment not ready yet, continuing...');

          } catch (error: any) {
            console.error('Verification error:', error);
            if (currentAttempt >= maxAttempts) {
              setStatus('failed');
              setMessage('Payment verification timed out. Please check your account or contact support.');
              setTimeout(() => onComplete(false), 5000);
              return;
            }
          }
        }

        // Max attempts reached
        console.log('⏱️ Max verification attempts reached');
        setStatus('failed');
        setMessage('Payment verification timed out. Please check your email for confirmation or contact support.');
        localStorage.removeItem('active_payment_checkout');
        setTimeout(() => onComplete(false), 5000);
      };

      pollVerification();
    };

    verifyPayment();
  }, [onComplete]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
          {status === 'processing' && (
            <>
              <Loader2 className="mx-auto text-indigo-600 animate-spin mb-6" size={64} />
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Processing Payment</h2>
              <p className="text-slate-600 mb-6">{message}</p>
              <div className="bg-indigo-50 rounded-xl p-4">
                <p className="text-sm text-indigo-700">
                  Please don't close this window or refresh the page
                </p>
              </div>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mb-6 relative">
                <CheckCircle className="mx-auto text-emerald-500" size={64} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full animate-ping opacity-20"></div>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Payment Successful!</h2>
              <p className="text-slate-600 mb-6">{message}</p>
              <div className="bg-emerald-50 rounded-xl p-4">
                <p className="text-sm text-emerald-700">
                  Redirecting you to dashboard...
                </p>
              </div>
            </>
          )}

          {status === 'failed' && (
            <>
              <XCircle className="mx-auto text-red-500 mb-6" size={64} />
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Payment Failed</h2>
              <p className="text-slate-600 mb-6">{message}</p>
              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-sm text-red-700">
                  You will be redirected shortly...
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentProcessing;
