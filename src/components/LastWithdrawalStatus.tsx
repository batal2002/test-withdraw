"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useWithdrawStore, type Withdrawal } from "@/store/withdrawStore";
import {
    getLastWithdrawalId,
    setLastWithdrawalId,
} from "@/lib/lastWithdrawalStorage";

type FetchState =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "success"; data: Withdrawal }
    | { status: "error"; error: string };

export const LastWithdrawalStatus = () => {
    const { data } = useSession();
    const userId = data?.user?.id ?? data?.user?.email ?? "";

    const lastCreatedId = useWithdrawStore((s) => s.withdrawal?.id);

    const [state, setState] = useState<FetchState>({ status: "idle" });
    const [lastId, setLastId] = useState<string | undefined>(undefined);

    useEffect(() => {
        if (!userId) {
            setLastId(undefined);
            return;
        }
        const stored = getLastWithdrawalId(userId);
        if (stored) {
            setLastId(stored);
        }
    }, [userId]);

    useEffect(() => {
        if (!userId || !lastCreatedId) return;
        setLastId(lastCreatedId);
        setLastWithdrawalId(userId, lastCreatedId);
    }, [userId, lastCreatedId]);

    useEffect(() => {
        if (!lastId) {
            setState({ status: "idle" });
            return;
        }

        const controller = new AbortController();

        const load = async () => {
            setState({ status: "loading" });
            try {
                const res = await fetch(`/api/v1/withdrawals/${lastId}`, {
                    signal: controller.signal,
                });

                if (!res.ok) {
                    const data = await res.json().catch(() => null);
                    throw new Error(data?.error || `HTTP error ${res.status}`);
                }

                const data = (await res.json()) as Withdrawal;
                setState({ status: "success", data });
            } catch (e) {
                if (controller.signal.aborted) return;
                const message =
                    e instanceof Error ? e.message : typeof e === "string" ? e : "Unknown error";
                setState({ status: "error", error: message });
            }
        };

        void load();

        return () => {
            controller.abort();
        };
    }, [lastId]);

    if (!lastId) {
        return null;
    }

    if (state.status === "loading") {
        return <p>Loading last withdrawal...</p>;
    }

    if (state.status === "error") {
        return <p className="text-red-600">Failed to load last withdrawal: {state.error}</p>;
    }

    if (state.status === "success") {
        return (
            <div className="mt-4">
                <b>Last withdrawal (via GET)</b>
                <p>ID: {state.data.id}</p>
                <p>Amount: {state.data.amount}</p>
                <p>Destination: {state.data.destination}</p>
                <p>Status: {state.data.status}</p>
            </div>
        );
    }

    return null;
};

