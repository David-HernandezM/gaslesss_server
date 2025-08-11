declare namespace NodeJS {
  interface ProcessEnv {
    TOKENS_TO_ADD_TO_VOUCHER: string;
    INIT_VOUCHER_BLOCKS_DURATION: string;
    INIT_VOUCHER_BALANCE: string;
    MIN_VOUCHER_BALANCE: string;
    BLOCKS_TO_RENEW_VOUCHER: string;
    TIME_TO_WAIT_IN_MS: string;
    SPONSOR_NAME: string;
    SPONSOR_MNEMONIC: string;
    NETWORK: string;
    PORT: string;
  }
}