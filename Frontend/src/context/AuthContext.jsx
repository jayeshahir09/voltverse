import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const val = localStorage.getItem('token');
    return (val && val !== 'null' && val !== 'undefined') ? val : null;
  });
  const [role, setRole] = useState(() => {
    const val = localStorage.getItem('userRole');
    return (val && val !== 'null' && val !== 'undefined') ? val : null;
  });
  const [email, setEmail] = useState(() => {
    const val = localStorage.getItem('userEmail');
    return (val && val !== 'null' && val !== 'undefined') ? val : null;
  });
  const [userId, setUserId] = useState(() => {
    const val = localStorage.getItem('userId');
    return (val && val !== 'null' && val !== 'undefined') ? val : null;
  });
  const [ownerId, setOwnerId] = useState(() => {
    const val = localStorage.getItem('ownerId');
    return (val && val !== 'null' && val !== 'undefined') ? val : null;
  });

  const login = (newToken, newRole, newEmail, id) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('userRole', newRole);
    localStorage.setItem('userEmail', newEmail);
    
    setToken(newToken);
    setRole(newRole);
    setEmail(newEmail);

    if (newRole === 'OWNER') {
      localStorage.setItem('ownerId', id);
      setOwnerId(id);
      localStorage.removeItem('userId');
      setUserId(null);
    } else {
      localStorage.setItem('userId', id);
      setUserId(id);
      localStorage.removeItem('ownerId');
      setOwnerId(null);
    }
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
    setEmail(null);
    setUserId(null);
    setOwnerId(null);
  };

  const isAuthenticated = !!token;
  const isOwner = role === 'OWNER';

  return (
    <AuthContext.Provider value={{
      token,
      role,
      email,
      userId,
      ownerId,
      isAuthenticated,
      isOwner,
      login,
      logout
    }}>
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
