// src/utils/recentAccounts.ts

export type RecentAccount = {
  email: string;
  name?: string;
  avatar?: string;
  provider: "local" | "google" | "apple" | "twitter" | string;
  lastUsed: string; // ISO string
};

const KEY = "recentAccounts_v1";

/** Safely load accounts from localStorage */
export function loadRecentAccounts(): RecentAccount[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((x) => x && typeof x.email === "string")
      .map((x) => {
        const acc: RecentAccount = {
          email: x.email,
          name: typeof x.name === "string" ? x.name : "",
          provider: (x.provider as any) || "local",
          lastUsed:
            typeof x.lastUsed === "string"
              ? x.lastUsed
              : new Date().toISOString(),
        };

        if (typeof x.avatar === "string" && x.avatar.trim() !== "") {
          acc.avatar = x.avatar.trim();
        }

        return acc;
      });
  } catch (e) {
    console.error("loadRecentAccounts error", e);
    return [];
  }
}

/** Save or update one recent account (newest first, max 6) */
export function saveRecentAccount(acc: RecentAccount) {
  try {
    const current = loadRecentAccounts();

    const cleanAvatar =
      acc.avatar && acc.avatar.trim() !== "" ? acc.avatar.trim() : undefined;

    const normalized: RecentAccount = {
      email: acc.email,
      name: acc.name ?? "",
      provider: acc.provider || "local",
      lastUsed: acc.lastUsed || new Date().toISOString(),
      ...(cleanAvatar ? { avatar: cleanAvatar } : {}),
    };

    const filtered = current.filter(
      (x) => !(x.email === normalized.email && x.provider === normalized.provider)
    );

    filtered.unshift(normalized);

    // sort by lastUsed (newest first)
    filtered.sort((a, b) => {
      const da = Date.parse(a.lastUsed);
      const db = Date.parse(b.lastUsed);
      return db - da;
    });

    localStorage.setItem(KEY, JSON.stringify(filtered.slice(0, 6)));
  } catch (e) {
    console.error("saveRecentAccount error", e);
  }
}

/** Remove one account */
export function removeRecentAccount(email: string, provider: string) {
  try {
    const list = loadRecentAccounts().filter(
      (x) => !(x.email === email && x.provider === provider)
    );
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch (e) {
    console.error("removeRecentAccount error", e);
  }
}
