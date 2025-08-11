import { isValidAddress } from "../utils";
import { z } from "zod";

export const createVoucherSchema = z.object({
    userAddress: z.string().refine(isValidAddress, "Bad address provided"),
    contractsAddress: z.array(z.string().refine(isValidAddress, "Bad contract addresses provided"))
});

export const updateVoucherSchema = z.object({
    userAddress: z.string().refine(isValidAddress, "Bad address provided"),
    voucherAddress: z.string().refine(isValidAddress, "Bad voucher address provided")
});