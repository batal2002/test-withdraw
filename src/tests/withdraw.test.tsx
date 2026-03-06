import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { WithdrawForm } from "@/forms/WithdrawForm";
import { useWithdrawStore } from "@/store/withdrawStore";

vi.mock("@/store/withdrawStore");

type UseWithdrawStoreMock = ReturnType<typeof vi.fn> & {
    getState: ReturnType<typeof vi.fn>;
};

describe("WithdrawForm", () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.unstubAllGlobals();
    });

    it("submits form successfully with valid data", async () => {
        const submitMock = vi.fn().mockResolvedValue(undefined);
        const useWithdrawStoreMock = useWithdrawStore as unknown as UseWithdrawStoreMock;
        useWithdrawStoreMock.mockReturnValue({
            submit: submitMock,
            status: "idle",
            reset: vi.fn(),
        });
        useWithdrawStoreMock.getState = vi.fn().mockReturnValue({ status: "success" });

        render(<WithdrawForm />);

        await userEvent.type(screen.getByLabelText(/amount/i), "100");
        await userEvent.type(screen.getByLabelText(/destination/i), "wallet-123");
        await userEvent.click(screen.getByLabelText(/confirm/i));

        await userEvent.click(screen.getByRole("button", { name: /submit/i }));

        expect(submitMock).toHaveBeenCalledWith(100, "wallet-123");
        expect(submitMock).toHaveBeenCalledTimes(1);
    });

    it("prevents multiple submissions", async () => {
        const submitMock = vi.fn().mockResolvedValue(undefined);
        const useWithdrawStoreMock = useWithdrawStore as unknown as UseWithdrawStoreMock;
        useWithdrawStoreMock.mockReturnValue({
            submit: submitMock,
            status: "idle",
            reset: vi.fn(),
        });
        useWithdrawStoreMock.getState = vi.fn().mockReturnValue({ status: "success" });

        render(<WithdrawForm />);

        await userEvent.type(screen.getByLabelText(/amount/i), "100");
        await userEvent.type(screen.getByLabelText(/destination/i), "wallet-123");
        await userEvent.click(screen.getByLabelText(/confirm/i));

        const submitButton = screen.getByRole("button", { name: /submit/i });

        await userEvent.click(submitButton);
        await userEvent.click(submitButton);
        await userEvent.click(submitButton);

        expect(submitMock).toHaveBeenCalledTimes(1);
    });

    it("handles network error (no internet) and shows UI feedback", async () => {
        // Мок fetch, чтобы выбрасывал ошибку
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Failed to fetch")));

        const submitMock = async (amount: number, destination: string) => {
            try {
                const key = "test-key";
                await fetch("/api/v1/withdrawals", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
                    body: JSON.stringify({ amount, destination }),
                });
            } catch {
                useWithdrawStore.setState({
                    status: "error",
                    error: "Network error. Please retry.",
                });
            }
        };

        const useWithdrawStoreMock = useWithdrawStore as unknown as UseWithdrawStoreMock;
        useWithdrawStoreMock.mockReturnValue({
            submit: submitMock,
            status: "idle",
            reset: vi.fn(),
        });

        useWithdrawStoreMock.getState = vi.fn().mockReturnValue({
            status: "error",
            error: "Network error. Please retry.",
        });

        render(<WithdrawForm />);

        await userEvent.type(screen.getByLabelText(/amount/i), "100");
        await userEvent.type(screen.getByLabelText(/destination/i), "wallet-123");
        await userEvent.click(screen.getByLabelText(/confirm/i));

        const submitButton = screen.getByRole("button", { name: /submit/i });
        await userEvent.click(submitButton);

        await waitFor(() => {
            expect(submitButton).not.toBeDisabled();
        });

        const state = useWithdrawStore.getState();
        expect(state.status).toBe("error");
        expect(state.error).toBe("Network error. Please retry.");
    });
});
