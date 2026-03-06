"use client";

import { useWithdrawStore } from "@/store/withdrawStore";
import { useShallow } from "zustand/shallow";

export function WithdrawStatus() {
    const { status, withdrawal, error } = useWithdrawStore(
        useShallow((s) => ({
            status: s.status,
            withdrawal: s.withdrawal,
            error: s.error,
        })),
    );

    if (status === "loading") return <p>Processing...</p>;

    if (status === "error") return <p className={"text-red-600"}>{error}</p>;

    if (status === "success")
        return (
            <div>
                <b>Request successful</b>
                <p>ID: {withdrawal?.id}</p>
                <p>Status: {withdrawal?.status}</p>
            </div>
        );

    return null;
}
