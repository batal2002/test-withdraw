"use client";

import { FormEvent, useCallback, useState } from "react";
import {
    Input,
    Label,
    Button,
    Form,
    TextField,
    FieldError,
    Description,
    Checkbox,
} from "@heroui/react";
import { useWithdrawStore } from "@/store/withdrawStore";
import { useShallow } from "zustand/shallow";

const isPositiveNumber = (value: string) => {
    const n = Number(value);
    return !Number.isNaN(Number(value)) && n > 0;
};

const validateAmount = (value: string) => {
    if (!isPositiveNumber(value)) {
        return "Please enter only numbers";
    }
    return null;
};

const initialValues = {
    amount: "",
    destination: "",
    confirm: false,
};

export const WithdrawForm = () => {
    const [amount, setAmount] = useState(initialValues.amount);
    const [destination, setDestination] = useState(initialValues.destination);
    const [confirm, setConfirm] = useState(initialValues.confirm);

    const { submit, status } = useWithdrawStore(
        useShallow((s) => ({
            submit: s.submit,
            status: s.status,
        })),
    );

    const isValid = isPositiveNumber(amount) && destination.trim().length > 0 && confirm;

    const resetForm = useCallback(() => {
        setAmount(initialValues.amount);
        setDestination(initialValues.destination);
        setConfirm(initialValues.confirm);
    }, []);

    const handleSubmit = useCallback(
        async (e: FormEvent) => {
            e.preventDefault();

            if (!isValid || status === "loading") return;

            await submit(Number(amount), destination);

            const latestStatus = useWithdrawStore.getState().status;
            if (latestStatus === "success") {
                resetForm();
            }
        },
        [amount, destination, isValid, resetForm, status, submit],
    );

    return (
        <Form className="flex w-96 flex-col gap-4" onSubmit={handleSubmit}>
            <TextField
                isRequired
                name="amount"
                type="text"
                validate={validateAmount}
            >
                <Label>Amount</Label>
                <Input value={amount} onChange={(e) => setAmount(e.target.value)} />
                <Description>This field is required</Description>
                <FieldError />
            </TextField>

            <TextField isRequired name="destination" type="text">
                <Label>Destination</Label>
                <Input value={destination} onChange={(e) => setDestination(e.target.value)} />
                <Description>This field is required</Description>
                <FieldError />
            </TextField>

            <Checkbox id="confirm" isSelected={confirm} onChange={setConfirm}>
                <Checkbox.Control>
                    <Checkbox.Indicator />
                </Checkbox.Control>
                <Checkbox.Content>
                    <Label htmlFor="confirm">Confirm</Label>
                </Checkbox.Content>
            </Checkbox>

            <div className="flex gap-2">
                <Button isDisabled={!isValid || status === "loading"} type="submit">
                    Submit
                </Button>
                <Button type="reset" variant="secondary" onClick={resetForm}>
                    Reset
                </Button>
            </div>
        </Form>
    );
};
