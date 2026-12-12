import { useEffect, useRef } from "react";
import "./GoogleSignIn.css";
function GoogleSignIn({ onSuccess, onError }) {
  const buttonRef = useRef(null);
  const successRef = useRef(onSuccess);
  const errorRef = useRef(onError);

  useEffect(() => {
    successRef.current = onSuccess;
    errorRef.current = onError;
  }, [onSuccess, onError]);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!clientId) {
      errorRef.current?.("Google Client ID is missing.");
      return;
    }

    let cancelled = false;

    const initializeGoogle = () => {
      if (cancelled || !window.google || !buttonRef.current) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            await successRef.current(response.credential);
          } catch (error) {
            errorRef.current?.(
              error.response?.data?.message ||
                "Google Sign-In failed. Please try again.",
            );
          }
        },
      });

      buttonRef.current.innerHTML = "";

      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: "continue_with",
        width: 320,
      });
    };

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]',
    );

    if (window.google?.accounts?.id) {
      initializeGoogle();
    } else if (existingScript) {
      existingScript.addEventListener("load", initializeGoogle);
    } else {
      const script = document.createElement("script");

      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      script.onerror = () => {
        errorRef.current?.("Unable to load Google Sign-In.");
      };

      document.head.appendChild(script);
    }

    return () => {
      cancelled = true;

      existingScript?.removeEventListener("load", initializeGoogle);
    };
  }, []);

  return (
    <div className="google-signin-container">
      <div ref={buttonRef}></div>
    </div>
  );
}

export default GoogleSignIn;
