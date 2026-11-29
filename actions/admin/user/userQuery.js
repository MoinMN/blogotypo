const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Builds the Mongo filter for the admin users list.
// Every value is type-checked so nothing but plain strings reaches the query.
export const buildUserQuery = ({ text, verified, banned, provider } = {}) => {
  const query = { role: "user" };

  const search = typeof text === "string" ? text.trim().slice(0, 100) : "";
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [{ name: regex }, { email: regex }];
  }

  if (verified === "verified") query.top_creator = true;
  else if (verified === "unverified") query.top_creator = { $ne: true };

  if (banned === "banned") query.isBanned = true;
  else if (banned === "unbanned") query.isBanned = { $ne: true };

  if (typeof provider === "string" && provider && provider !== "all") {
    query.provider = provider;
  }

  return query;
};