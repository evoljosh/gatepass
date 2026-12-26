export const CATEGORIES = ["Concert", "Sports", "Conference", "Festival", "Theatre", "Other"];

export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const money = (n) => `D${Number(n).toLocaleString()}`;
