import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
const policy = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
if (!policy) throw new Error("Missing content security policy");
const directives = Object.fromEntries(
  policy.split(";").filter((part) => part.trim()).map((part) => {
    const [name, ...sources] = part.trim().split(/\s+/);
    return [name, sources];
  }),
);

describe("safe browser security policy", () => {
  it("blocks arbitrary inline scripts and evaluated strings", () => {
    expect(directives["script-src"]).not.toContain("'unsafe-inline'");
    expect(directives["script-src"]).not.toContain("'unsafe-eval'");
    expect(directives["script-src"]).toContain("'self'");
  });

  it("permits CAPTCHA scripts and embedded challenge frames", () => {
    expect(directives["script-src"]).toEqual(expect.arrayContaining([
      "https://www.google.com", "https://www.gstatic.com",
    ]));
    expect(directives["frame-src"]).toContain("https://www.google.com");
  });

  it("preserves current dynamic styling", () => {
    expect(directives["style-src"]).toContain("'unsafe-inline'");
  });

  it("loads images only from the site, its own storage and the CAPTCHA provider", () => {
    expect(directives["img-src"]).toEqual([
      "'self'", "data:", "blob:",
      "https://rhrizimhevsqalohmgyu.supabase.co",
      "https://www.google.com", "https://www.gstatic.com",
    ]);
    expect(directives["img-src"]).not.toContain("https:");
  });

  it("blocks plugins and restricts base URLs and form destinations", () => {
    expect(directives["object-src"]).toEqual(["'none'"]);
    expect(directives["base-uri"]).toEqual(["'self'"]);
    expect(directives["form-action"]).toEqual(["'self'"]);
  });

  it("keeps the alternative Vercel policy aligned except for its real frame header", () => {
    const config = JSON.parse(readFileSync(resolve(process.cwd(), "vercel.json"), "utf8"));
    const header = config.headers[0].headers.find((entry: { key: string }) => entry.key === "Content-Security-Policy");
    expect(header.value.replace("frame-ancestors 'self'; ", "")).toBe(policy);
    expect(directives).not.toHaveProperty("frame-ancestors");
  });
});