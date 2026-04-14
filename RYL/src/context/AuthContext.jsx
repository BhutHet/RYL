import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      const storedAdmin = localStorage.getItem('adminSession');

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      if (storedAdmin) {
        setAdmin(JSON.parse(storedAdmin));
      }
    } catch (error) {
      console.error('Error loading auth state:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = (userData) => {
    const userObj = {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      isLoggedIn: true,
      rememberMe: userData.rememberMe || false,
    };
    localStorage.setItem('user', JSON.stringify(userObj));
    setUser(userObj);
  };

  const adminLogin = (adminData) => {
    const adminObj = {
      username: adminData.username,
      isAdmin: true,
      loginTime: new Date().toISOString(),
    };
    localStorage.setItem('adminSession', JSON.stringify(adminObj));
    setAdmin(adminObj);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  const adminLogout = () => {
    localStorage.removeItem('adminSession');
    setAdmin(null);
  };

  const isUserLoggedIn = user && user.isLoggedIn;
  const isAdminLoggedIn = admin && admin.isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        loading,
        login,
        logout,
        adminLogin,
        adminLogout,
        isUserLoggedIn,
        isAdminLoggedIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
