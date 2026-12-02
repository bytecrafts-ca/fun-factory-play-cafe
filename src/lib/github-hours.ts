import type { HoursFile } from "@/lib/hours-admin";

/**
 * Saves the hours file to GitHub. Vercel redeploys on every push to the branch,
 * so changes go live in roughly 1 to 3 minutes. Needs GITHUB_TOKEN (repo contents write).
 */
const HOURS_PATH = "src/data/hours.json";

function config() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");
  return {
    token,
    repo: process.env.GITHUB_REPO ?? "bytecrafts-ca/fun-factory-play-cafe",
    branch: process.env.GITHUB_BRANCH ?? "main",
  };
}

function githubHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
}

export async function readHoursFile(): Promise<{ sha: string; data: HoursFile }> {
  const { token, repo, branch } = config();
  const res = await fetch(
    `https://api.github.com/repos/${repo}/contents/${HOURS_PATH}?ref=${branch}`,
    { headers: githubHeaders(token), cache: "no-store" },
  );
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);

  const json = (await res.json()) as { sha: string; content: string };
  const text = Buffer.from(json.content, "base64").toString("utf8");
  return { sha: json.sha, data: JSON.parse(text) as HoursFile };
}

export async function writeHoursFile(data: HoursFile, sha: string, message: string) {
  const { token, repo, branch } = config();
  const content = Buffer.from(`${JSON.stringify(data, null, 2)}\n`).toString("base64");
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/${HOURS_PATH}`, {
    method: "PUT",
    headers: githubHeaders(token),
    body: JSON.stringify({ message, content, sha, branch }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GitHub save failed (${res.status})`);
}
