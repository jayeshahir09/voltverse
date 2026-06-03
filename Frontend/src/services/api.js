/**
 * Centralized apiFetch utility to communicate with the Spring Boot backend.
 * Automatically attaches JWT Authorization headers and handles token expiration.
 */

export const apiFetch = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  
  // Set default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const fetchOptions = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, fetchOptions);

    if (response.status === 401 || response.status === 403) {
      // Clear auth data and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userId');
      localStorage.removeItem('ownerId');
      localStorage.removeItem('userEmail');
      
      // Prevent infinite redirect loops if we are already on login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?expired=true';
      }
      
      throw new Error('Authentication expired or unauthorized.');
    }

    return response;
  } catch (error) {
    console.error('API Fetch Error:', error);
    throw error;
  }
};
