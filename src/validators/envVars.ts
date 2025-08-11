import { isValidAddress } from "../utils";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
    INIT_VOUCHER_BALANCE: z.string().default("3000"),
    INIT_VOUCHER_BLOCKS_DURATION: z.string().transform(val => Number(val)),
    MIN_VOUCHER_BALANCE: z.string().transform(val => Number(val)),
    BLOCKS_TO_RENEW_VOUCHER: z.string().transform(val => Number(val)),
    TOKENS_TO_ADD_TO_VOUCHER: z.string().transform(val => Number(val)),
    TIME_TO_WAIT_IN_MS: z.string().transform(val => Number(val)),
    SPONSOR_NAME: z.string().default("sponsor"),
    SPONSOR_MNEMONIC: z.string(),
    NETWORK: z.enum(["wss://rpc.vara.network", "wss://testnet.vara.network", "ws://localhost:9944"]).default("wss://testnet.vara.network"),
    PORT: z.string().optional()
});

const env = envSchema.parse(process.env);

export default {
  ...env
}