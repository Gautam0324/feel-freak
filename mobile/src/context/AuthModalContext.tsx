import React, { createContext, useContext, useState } from 'react';
import { User } from '../types';

interface AuthModalContextType {
  isAuthModalVisible: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  requireAuth: (action: () => void) => void;
}

const AuthModalContext = createContext<AuthModalContextType>({
  isAuthModalVisible: false,
  openAuthModal: () => {},
  closeAuthModal: () => {},
  currentUser: null,
  setCurrentUser: () => {},
  requireAuth: () => {},
});

export const AuthModalProvider: React.FC<{
  children: React.ReactNode;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
}> = ({ children, currentUser, setCurrentUser }) => {
  const [isAuthModalVisible, setIsAuthModalVisible] = useState(false);

  const openAuthModal = () => setIsAuthModalVisible(true);
  const closeAuthModal = () => setIsAuthModalVisible(false);

  const requireAuth = (action: () => void) => {
    if (currentUser) {
      action();
    } else {
      setIsAuthModalVisible(true);
    }
  };

  return (
    <AuthModalContext.Provider
      value={{
        isAuthModalVisible,
        openAuthModal,
        closeAuthModal,
        currentUser,
        setCurrentUser,
        requireAuth,
      }}
    >
      {children}
    </AuthModalContext.Provider>
  );
};

export const useAuthModal = () => useContext(AuthModalContext);

