import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

export default function GoogleLoginButton() {
  const { googleLogin } = useAuthStore();
  const navigate        = useNavigate();
  const btnRef          = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return; // Google not configured — hide button silently

    // Load Google Identity Services script once
    const existingScript = document.getElementById('google-gsi');
    if (existingScript) {
      if (window.google) initGoogle();
      return;
    }

    const script  = document.createElement('script');
    script.id     = 'google-gsi';
    script.src    = 'https://accounts.google.com/gsi/client';
    script.async  = true;
    script.defer  = true;
    script.onload = initGoogle;
    document.head.appendChild(script);

    return () => {};
  }, []);

  const initGoogle = () => {
    if (!window.google || !btnRef.current) return;
    window.google.accounts.id.initialize({
      client_id:         GOOGLE_CLIENT_ID,
      callback:          handleCredentialResponse,
      auto_select:       false,
      cancel_on_tap_outside: true,
    });
    window.google.accounts.id.renderButton(btnRef.current, {
      theme: 'outline',
      size:  'large',
      text:  'continue_with',
      width: btnRef.current.offsetWidth || 380,
      shape: 'rectangular',
    });
    setLoaded(true);
  };

  const handleCredentialResponse = async (response) => {
    const toastId = toast.loading('Signing in with Google...');
    const result  = await googleLogin(response.credential);
    toast.dismiss(toastId);
    if (result.success) {
      toast.success('Signed in with Google! 🎉');
      navigate('/');
    } else {
      toast.error(result.message);
    }
  };

  // If no Google Client ID configured, show nothing
  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <div className="w-full">
      <div ref={btnRef} className="w-full flex justify-center" style={{ minHeight: '44px' }} />
      {!loaded && (
        <div className="w-full h-11 bg-ink-100 dark:bg-ink-800 rounded-xl animate-pulse" />
      )}
    </div>
  );
}
