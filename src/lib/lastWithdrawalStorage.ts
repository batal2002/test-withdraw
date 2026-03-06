const STORAGE_KEY = "last-withdrawal";

type Stored = { userId: string; withdrawalId: string };

export function getLastWithdrawalId(userId: string): string | undefined {
    if (typeof window === "undefined") return undefined;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return undefined;
        const parsed = JSON.parse(raw) as Stored;
        return parsed.userId === userId ? parsed.withdrawalId : undefined;
    } catch {
        return undefined;
    }
}

export function setLastWithdrawalId(userId: string, withdrawalId: string): void {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ userId, withdrawalId } satisfies Stored),
        );
    } catch {
        // ignore
    }
}

export function clearLastWithdrawal(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(STORAGE_KEY);
}
