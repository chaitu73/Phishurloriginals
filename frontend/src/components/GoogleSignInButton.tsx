import { useEffect, useRef, useState } from 'react';
import { authApi } from '@/services/api';
import type { JwtResponse } from '@/types';

interface GoogleSignInButtonProps {
  onAuthenticated: (data: JwtResponse) => void;
  onError: (message: string) => void;
  onLoadingChange: (isLoading: boolean) => void;
  disabled: boolean;
}

type GoogleCredentialHandler = (credential?: string) => void;

let initializedClientId: string | null = null;
let activeCredentialHandler: GoogleCredentialHandler | null = null;

function handleGoogleCredential(response: { credential?: string }) {
  activeCredentialHandler?.(response.credential);
}

export function GoogleSignInButton({
  onAuthenticated,
  onError,
  onLoadingChange,
  disabled,
}: GoogleSignInButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onAuthenticated, onError, onLoadingChange });
  const [sdkError, setSdkError] = useState('');
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  callbacks.current = { onAuthenticated, onError, onLoadingChange };

  useEffect(() => {
    if (!clientId) return;

    let active = true;
    const handleCredential: GoogleCredentialHandler = async (credential) => {
      if (!credential) {
        callbacks.current.onError('Google did not return a sign-in credential.');
        return;
      }

      callbacks.current.onLoadingChange(true);
      try {
        const data = await authApi.googleLogin({ credential });
        callbacks.current.onAuthenticated(data);
      } catch (error: any) {
        callbacks.current.onError(
          error.response?.data?.message ?? 'Google sign-in failed. Please try again.'
        );
      } finally {
        callbacks.current.onLoadingChange(false);
      }
    };

    activeCredentialHandler = handleCredential;
    const renderGoogleButton = () => {
      if (!active || !buttonRef.current || !window.google?.accounts.id) return;

      if (initializedClientId !== clientId) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleGoogleCredential,
        });
        initializedClientId = clientId;
      }

      buttonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: 400,
      });
    };

    const script = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    const handleScriptError = () => setSdkError('Unable to load Google sign-in.');
    if (window.google?.accounts.id) {
      renderGoogleButton();
    } else if (script) {
      script.addEventListener('load', renderGoogleButton);
      script.addEventListener('error', handleScriptError);
    } else {
      setSdkError('Unable to load Google sign-in.');
    }

    return () => {
      active = false;
      if (activeCredentialHandler === handleCredential) {
        activeCredentialHandler = null;
      }
      script?.removeEventListener('load', renderGoogleButton);
      script?.removeEventListener('error', handleScriptError);
    };
  }, [clientId]);

  if (!clientId) {
    return (
      <div className="text-center">
        <button
          type="button"
          disabled
          className="w-full rounded-lg border border-white/10 bg-white text-sm font-medium text-slate-500 py-2.5 disabled:cursor-not-allowed"
        >
          Continue with Google
        </button>
        <p className="notice-text text-xs text-slate-500 mt-2">
          Configure VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID to enable Google sign-in.
        </p>
      </div>
    );
  }

  return (
    <div>
      {sdkError ? (
        <p role="alert" className="notice-text text-rose-400 text-xs text-center">{sdkError}</p>
      ) : (
        <div
          ref={buttonRef}
          className={`flex justify-center ${disabled ? 'pointer-events-none opacity-60' : ''}`}
        />
      )}
    </div>
  );
}
