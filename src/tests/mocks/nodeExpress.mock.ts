import { Response } from "express";
import { vi } from "vitest";

// export const mockVoucherCreated = vi.fn().mockReturnValue({
//     message: "Voucher created",
//     voucherId: "0x012345"
// });

const json = vi.fn();
const status = vi.fn(() => ({ json }));

// export const mockVoucherUpdated = vi.fn().mockReturnValue({
//     message: "voucher updated",
//     voucherId: "0x12345"
// });

export const mockResponse = {
    res: status
} as unknown as Response;