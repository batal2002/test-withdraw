import { create } from "zustand";

export type WithdrawStatus = "pending" | "completed" | "failed";

export type Withdrawal = {
    id: string;
    amount: number;
    destination: string;
    status: WithdrawStatus;
};

type State = {
    status: "idle" | "loading" | "success" | "error";
    withdrawal?: Withdrawal;
    error?: string;
    idempotencyKey?: string;

    submit: (amount: number, destination: string) => Promise<void>;
};

export const useWithdrawStore = create<State>()((set, get) => ({
    status: "idle",
    idempotencyKey: undefined,

    submit: async (amount, destination) => {
        try {
            const key = get().idempotencyKey ?? crypto.randomUUID();

            set({
                status: "loading",
                error: undefined,
                idempotencyKey: key,
            });

            const res = await fetch("/api/v1/withdrawals", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Idempotency-Key": key,
                },
                body: JSON.stringify({ amount, destination }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.error || `HTTP error ${res.status}`);
            }

            set({
                status: "success",
                withdrawal: data,
                idempotencyKey: undefined,
            });
        } catch (e: unknown) {
            const errorMessage =
                e instanceof Error ? e.message : typeof e === "string" ? e : "Unknown error";

            set({
                status: "error",
                error: errorMessage,
            });
        }
    },
}));
