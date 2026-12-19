export const roleContract = Object.freeze({
  student: "STUDENT",
  organisation: "COMPANY",
  admin: "MANAGEMENT",
});

export function canonicalRole(role) {
  return roleContract[role] ?? null;
}

export function accountStatus(role, document) {
  if (document.status === "SUSPENDED") return "suspended";
  if (document.status === "REJECTED") return "rejected";
  if (role === "organisation" && !document.verified) return "pending";
  return "active";
}

export function toAccount(role, document) {
  if (!document) return null;

  return {
    id: document.id,
    email:
      role === "organisation"
        ? document.contact_email
        : document.email,
    passwordHash: document.password_hash,
    role,
    canonicalRole: canonicalRole(role),
    status: accountStatus(role, document),
    lastLogin: document.last_login_at ?? null,
  };
}
