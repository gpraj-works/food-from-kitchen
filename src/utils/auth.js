export const AUTHORIZED_EMAILS = (
  process.env.REACT_APP_ADMIN_EMAILS || "work.gpraj@gmail.com"
)
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const isAuthorizedUser = (user) => {
  if (!user?.email) return false;
  return AUTHORIZED_EMAILS.includes(user.email.trim().toLowerCase());
};
