import { useEffect, useState } from "react";
import { getRole, Role } from "@/lib/role";

export function useRole(): Role | null {
  const [role, setRoleState] = useState<Role | null>(getRole());
  useEffect(() => {
    const h = () => setRoleState(getRole());
    window.addEventListener("rolechange", h);
    return () => window.removeEventListener("rolechange", h);
  }, []);
  return role;
}
