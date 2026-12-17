import "server-only";

export function disposition(kind: "inline" | "attachment", name: string) {
  const safe = name.replace(/[/\\]/g, "-").toWellFormed();
  return `${kind}; filename="${safe.replace(/[^\w .-]/g, "-")}"; filename*=UTF-8''${encodeURIComponent(safe).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`;
}
