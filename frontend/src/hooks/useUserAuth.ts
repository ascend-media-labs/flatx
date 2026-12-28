import { useCallback, useEffect, useState } from 'react';

export interface FlatxUser {
  name: string;
  phone: string;
}

const STORAGE_KEY = 'flatx_user_session';
const EVENT_NAME = 'flatx-user-auth';

function readUser(): FlatxUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.phone ? (parsed as FlatxUser) : null;
  } catch {
    return null;
  }
}

export function useUserAuth() {
  const [user, setUser] = useState<FlatxUser | null>(() => readUser());

  useEffect(() => {
    const sync = () => setUser(readUser());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const loginUser = useCallback((nextUser: FlatxUser) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    window.dispatchEvent(new Event(EVENT_NAME));
  }, []);

  const logoutUser = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    window.dispatchEvent(new Event(EVENT_NAME));
  }, []);

  return { user, loginUser, logoutUser };
}
