import { GearApi } from "@gear-js/api";
import { HexString } from "@polkadot/util/types";
import { SubmittableExtrinsic } from "@polkadot/api/types";
import { ISubmittableResult } from "@polkadot/types/types";
import { KeyringPair } from "@polkadot/keyring/types";
import Decimal from "decimal.js";

export function isValidAddress(address: string): boolean {
    return /^0x[0-9a-fA-F]+$/.test(address) 
        && address.length <= 66
        && address.length >= 64;
}

export function balanceOf(api: GearApi, address: HexString) {
  return new Promise<number>(async resolve => {
      const voucherBalance = await api.balance.findOut(address);
      const balance = new Decimal(voucherBalance.toString());
      const oneVara = new Decimal('1000000000000');
      const voucherBalanceFormatted = balance.dividedBy(oneVara).toNumber();

      resolve(voucherBalanceFormatted);
  });
}

export function addTokensToVoucherExtrinsic(
    api: GearApi,
    userAddress: HexString,
    voucherAddress: HexString,
    numOfTokens: number
) {
    const newVoucherData = {
        balanceTopUp: 1e12 * numOfTokens
    };

    const voucherUpdate = api.voucher.update(userAddress, voucherAddress, newVoucherData);

    return voucherUpdate;
}    

export function renewVoucherAmountOfBlocksExtrinsic(
    api: GearApi,
    userAddress: HexString,
    voucherAddress: HexString,
    numOfBlocks: number
) {
    const newVoucherData = {
        prolongDuration: numOfBlocks,
    };

    const voucherUpdate = api.voucher.update(userAddress, voucherAddress, newVoucherData);

    return voucherUpdate;
}

export function voucherDataIsExpired(
    api: GearApi,
    voucherData: any,
    userAddress: HexString,
) {
    return new Promise<boolean>(async resolve => {
        const blockHash = await api
            .blocks
            .getFinalizedHead();
        const blocks = await api
            .blocks
            .getBlockNumber(blockHash as Uint8Array);

        resolve(blocks.toNumber() > voucherData.expiry);
    });
}

export function voucherIsExpired(
    api: GearApi,
    userAddress: HexString, 
    voucherId: HexString
) {
    return new Promise<boolean>(async resolve => {
        const voucherData = await api
            .voucher
            .getDetails(userAddress, voucherId);
        const blockHash = await api
            .blocks
            .getFinalizedHead();
        const blocks = await api
            .blocks
            .getBlockNumber(blockHash as Uint8Array);

        resolve(blocks.toNumber() > voucherData.expiry);
    });
}

export async function submitBatch(keyring: KeyringPair, batch: SubmittableExtrinsic<"promise", ISubmittableResult>) {
  return new Promise<void>(async (resolve, reject) => {
    await batch.signAndSend(keyring, ({status}) => {
      if (status.isFinalized) {
        resolve();
      } else if (status.isDropped || status.isInvalid || status.isUsurped) {    
        reject("❌Transaction fail!!");
      }
    });
  });
}
