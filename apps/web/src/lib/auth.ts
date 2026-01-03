const TOKEN_KEY = "blog_admin_token";

const safeStorage = () => {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage;
};

export const auth = {
  getToken(): string | null {
    return safeStorage()?.getItem(TOKEN_KEY) ?? null;
  },
  setToken(token: string) {
    safeStorage()?.setItem(TOKEN_KEY, token);
  },
  clearToken() {
    safeStorage()?.removeItem(TOKEN_KEY);
  },
  isAuthenticated(): boolean {
    return Boolean(this.getToken());
  }
};
