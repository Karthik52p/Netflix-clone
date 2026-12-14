// Replaces Firebase.jsx. Same exports: signup, login, logout.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'streamflix_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const isLoggedIn = () => !!getToken();

// Acts like Firebase's onAuthStateChanged: App.jsx listens for this event
const notify = () => window.dispatchEvent(new Event('auth-change'));

async function request(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Expired or invalid token: log out
    if (res.status === 401 && token) {
      localStorage.removeItem(TOKEN_KEY);
      notify();
    }
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
}

const signup = async (name, email, password) => {
  try {
    const data = await request('/auth/signup', { method: 'POST', body: { name, email, password } });
    localStorage.setItem(TOKEN_KEY, data.token);
    notify();
  } catch (error) {
    console.log(error);
    alert(error.message);
  }
};

const login = async (email, password) => {
  try {
    const data = await request('/auth/login', { method: 'POST', body: { email, password } });
    localStorage.setItem(TOKEN_KEY, data.token);
    notify();
  } catch (error) {
    console.log(error);
    alert(error.message);
  }
};

const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  notify();
};

// Movie data now comes through your backend (same JSON shape as TMDB)
const getMovies = (category) => request(`/movies/category/${category}`);
const getMovieVideos = (id) => request(`/movies/${id}/videos`);

export { signup, login, logout, getMovies, getMovieVideos };
