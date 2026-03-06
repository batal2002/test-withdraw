"use client";

import { Button } from "@heroui/react";
import { signOutFunc } from "@/actions/sign-out";
import { useSession } from "next-auth/react";
import { clearLastWithdrawal } from "@/lib/lastWithdrawalStorage";

export const Header = () => {
    const { data } = useSession();
    if (!data?.user) {
        return null;
    }

    const handleLogout = () => {
        clearLastWithdrawal();
        void signOutFunc();
    };

    return (
        <header className={"flex p-2"}>
            <div className={" ml-auto"}>
                <span className={"mr-2"}>{data?.user.email}</span>
                <Button onClick={handleLogout}>Logout</Button>
            </div>
        </header>
    );
};
