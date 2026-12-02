"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import AuthModal from "@/components/auth/AuthModal";

const AuthModalContext = createContext({
  openAuthModal: () => {},
  closeAuthModal: () => {},
});

export function AuthModalProvider({ children }) {
  const [state, setState] = useState({ open: false, mode: "login", title: "", onSuccess: null });

  const openAuthModal = useCallback((options = {}) => {
    setState({
      open: true,
      mode: options.mode || "login",
      title: options.title || "",
      onSuccess: options.onSuccess || null,
    });
  }, []);

  const closeAuthModal = useCallback(() => {
    setState((s) => ({ ...s, open: false }));
  }, []);

  const value = useMemo(() => ({ openAuthModal, closeAuthModal }), [openAuthModal, closeAuthModal]);

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <AuthModal
        open={state.open}
        initialMode={state.mode}
        title={state.title}
        onClose={closeAuthModal}
        onSuccess={state.onSuccess}
      />
    </AuthModalContext.Provider>
  );
}

export const useAuthModal = () => useContext(AuthModalContext);
