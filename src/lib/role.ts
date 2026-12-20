export type Role = "resident" | "official";
const KEY = "mykanpur_role";

export function getRole(): Role | null {
  try {
    const r = localStorage.getItem(KEY);
    return r === "resident" || r === "official" ? r : null;
  } catch {
    return null;
  }
}
export function setRole(r: Role | null) {
  if (r) localStorage.setItem(KEY, r);
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("rolechange"));
}
