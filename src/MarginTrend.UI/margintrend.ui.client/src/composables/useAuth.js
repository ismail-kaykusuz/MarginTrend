import { ref, computed, shallowRef } from "vue";

const authUser = shallowRef(null);
const authInitialized = ref(false);

const emitAuthChanged = (authenticated) =>
  window.dispatchEvent(new CustomEvent("margintrend-auth-changed", { detail: { authenticated } }));

const loadPermissions = async () => {
  const res = await fetch("/api/Auth/permissions");
  return res.ok ? res.json() : null;
};

export function useAuth() {
  const isAuthenticated = computed(() => !!authUser.value);
  const permissions = computed(() => authUser.value?.permissions ?? []);

  const hasPermission = (key) => permissions.value.includes(key);

  async function initAuth() {
    if (authInitialized.value) return;
    try {
      const perms = await loadPermissions();
      authUser.value = perms ? { permissions: perms } : null;
      emitAuthChanged(!!perms);
    } catch (error) {
      authUser.value = null;
      emitAuthChanged(false);
    } finally {
      authInitialized.value = true;
    }
  }

  async function login(username, password) {
    const u = username?.trim(), p = password?.trim();
    if (!u || !p) return false;
    try {
      const ok = (await fetch("/api/Auth/login", {
        method: "POST",
        headers: { 'Content-Type': "application/json" },
        body: JSON.stringify({ Username: u, Password: p })
      })).ok;
      if (!ok) return false;
      const perms = await loadPermissions();
      return perms ? (authUser.value = { permissions: perms }, emitAuthChanged(true), true) : false;
    } catch (error) {
      return false;
    }
  }

  async function logout() {
    try {
      await fetch("/api/Auth/logout", { method: "POST" });
    } catch (error) { }
    authUser.value = null;
    emitAuthChanged(false);
  }

  return { isAuthenticated, authInitialized, authUser, permissions, hasPermission, initAuth, login, logout };
}

export function setupAuth401Handler(logoutFn) {
  window.addEventListener("unauthorized", () => {
    authUser.value = null;
    emitAuthChanged(false);
    logoutFn?.();
  });
}
