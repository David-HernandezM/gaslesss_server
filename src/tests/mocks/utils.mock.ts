import { vi } from "vitest";

export const submitBatch = vi.fn().mockResolvedValue(undefined);
export const renewVoucherAmountOfBlocksExtrinsic = vi.fn().mockReturnValue("extrinsic_renew");
export const addTokensToVoucherExtrinsic = vi.fn().mockReturnValue("extrinsic_add");
