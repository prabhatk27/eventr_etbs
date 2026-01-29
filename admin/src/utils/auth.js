export const login = (token, role) => {
  localStorage.setItem("token", token);
  localStorage.setItem("role", role);
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("isAdmin"); // cleanup legacy
  localStorage.removeItem("isGuard"); // cleanup legacy
};

export const getToken = () => localStorage.getItem("token");

export const isAdminAuthenticated = () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  return token && role === "ADMIN";
};

export const isGuardAuthenticated = () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  return token && role === "GUARD";
};
