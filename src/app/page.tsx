"use client";

import { WithdrawForm } from "../forms/WithdrawForm";
import { WithdrawStatus } from "@/components/WithdrawStatus";
import { LastWithdrawalStatus } from "@/components/LastWithdrawalStatus";

const WithdrawPage = () => {
    return (
        <>
            <WithdrawForm />
            <WithdrawStatus />
            <LastWithdrawalStatus />
        </>
    );
};

export default WithdrawPage;
