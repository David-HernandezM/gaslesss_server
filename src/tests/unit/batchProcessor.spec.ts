import { batchProcessor } from "../../server";
import { CreateVoucherRequest, UpdateVoucherRequest } from "../../models/voucherRequest";
import { vi, describe, it, expect, beforeAll, afterAll } from "vitest";
import { GearKeyring, GearApi, HexString } from "@gear-js/api";
import { KeyringPair } from "@polkadot/keyring/types";

const USER_ADDRESS: HexString = "0x6e58ecabe92da5b10ed54ae2afa24428d44979a047b90b2da3acd3dd7476a451";
const SPONSOR_MNEMONIC = "strong orchard plastic arena pyramid lobster lonely rich stomach label clog rubber";
const SPONSOR_NAME = "davidadmin"
const CONTRACT_ADDRESS: HexString = "0xac1638148112be57e78bc12b2d71571b082fb6ecfd31056eb14428429b9edcea";
const VOUCHER_ADDRESS: HexString = "0xf132bdb7467719e9f67a86eb12a47c4c9af0151e911fcb4f44aecdd9bdacc579";
const NETWORK = "wss://testnet.vara.network";
let api: GearApi | null = null; 
let sponsorKeyring: KeyringPair | undefined = undefined;

function createVoucherRequest(res: any): CreateVoucherRequest {
  return {
    userAddress: USER_ADDRESS,
    contractsAddress: [ CONTRACT_ADDRESS],
    voucherId: null,
    res
  }
}

function updateVoucherRequest(expired: boolean, addTokens: boolean, res: any): UpdateVoucherRequest {
  return {
    userAddress: USER_ADDRESS,
    voucherAddress: VOUCHER_ADDRESS,
    expired,
    addTokens,
    res
  }
}

beforeAll(async () => {
  console.log("Inicial")
  api = await GearApi.create({
    providerAddress: NETWORK
  });
  sponsorKeyring = await GearKeyring.fromMnemonic(SPONSOR_MNEMONIC, SPONSOR_NAME);
});

afterAll(async () => {  
  await api?.disconnect();
});

describe("batch success", () => {
  it("One request - create voucher", async () => {
    expect(api).toBeInstanceOf(GearApi);
    expect(sponsorKeyring).toBeDefined();

    
  });
});

describe("batchProcessor", async () => {
  const sponsorKeyring = await GearKeyring.fromMnemonic(SPONSOR_MNEMONIC, SPONSOR_NAME);
  const api = await GearApi.create({
    providerAddress: NETWORK
  });

  it("Create a new voucher", async () => {
    const json = vi.fn();
    // const status = vi.fn(() => ({ json }));
    const res = { json } as any;

    const createVoucherQueue: CreateVoucherRequest[] = [
      createVoucherRequest(res)
    ];

    const keyring = {} as any;

    await batchProcessor(api, sponsorKeyring, createVoucherQueue, []);

    expect(json).toHaveBeenCalledWith();
  }, { timeout: 20000 });
});
