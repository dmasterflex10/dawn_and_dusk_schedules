export function slugifyEntityName(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function doesEntityMatchScheduleName(
  entityId: string | null | undefined,
  domain: "binary_sensor" | "switch",
  suffix: "active" | "enabled",
  scheduleName: string
): boolean {
  if (!entityId) return true;
  const slug = slugifyEntityName(scheduleName);
  if (!slug) return true;
  const normalizedEntity = entityId.trim().toLowerCase();
  if (normalizedEntity === `${domain}.${slug}_${suffix}`) {
    return true;
  }
  const altSlug = slugifyEntityName(scheduleName.replace(/['’‘]/g, ""));
  if (altSlug && normalizedEntity === `${domain}.${altSlug}_${suffix}`) {
    return true;
  }
  return false;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand when clipboard API is blocked (e.g. plain HTTP HA)
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
