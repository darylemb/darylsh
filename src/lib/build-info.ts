import { execSync } from "node:child_process";

export interface BuildInfo {
    sha: string;
    shortSha: string;
    branch: string;
    commitUrl: string;
    workflowUrl: string;
}

const REPO = "https://github.com/darylemb/darylsh";
const WORKFLOW = `${REPO}/actions/workflows/ci-cd.yml`;

function git(command: string): string | null {
    try {
        const value = execSync(command, {
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
        }).trim();
        return value || null;
    } catch {
        return null;
    }
}

/** Resolve the commit and branch baked into this build. */
export function getBuildInfo(
    env: NodeJS.ProcessEnv = process.env,
): BuildInfo {
    const sha =
        env.CF_PAGES_COMMIT_SHA?.trim() ||
        git("git rev-parse HEAD") ||
        "unknown";
    const branch =
        env.CF_PAGES_BRANCH?.trim() ||
        git("git rev-parse --abbrev-ref HEAD") ||
        "unknown";
    const shortSha = sha === "unknown" ? sha : sha.slice(0, 7);

    return {
        sha,
        shortSha,
        branch,
        commitUrl: sha === "unknown" ? REPO : `${REPO}/commit/${sha}`,
        workflowUrl: WORKFLOW,
    };
}
