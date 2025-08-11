import express from 'express';
import { 
  CreateVoucherRequest,
  UpdateVoucherRequest
} from './models/voucherRequest';
import {
  addTokensToVoucherExtrinsic,
  renewVoucherAmountOfBlocksExtrinsic,
  submitBatch
} from "./utils"
import { SubmittableExtrinsic } from '@polkadot/api/types';
import { ISubmittableResult } from '@polkadot/types/types';
import { GearApi, GearKeyring, HexString } from '@gear-js/api';
import { KeyringPair } from '@polkadot/keyring/types';
import cors from "cors";
import envVars from './validators/envVars';
import voucherRoutes from "./routes/vouchers";

const ONE_TOKEN = 1e12;

export function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function batchProcessor(
  api: GearApi,
  keyring: KeyringPair,
  createVoucherQueue: CreateVoucherRequest[],
  updateVoucherQueue: UpdateVoucherRequest[]
) {
  while (true) {
    if (createVoucherQueue.length == 0 && updateVoucherQueue.length == 0) {
      console.log('⏳ Empty queue. waiting...');
      await sleep(Number(envVars.TIME_TO_WAIT_IN_MS));
      continue;
    }

    if (createVoucherQueue.length == 0 && updateVoucherQueue.length == 0) {
      continue;
    } 

    const numOfCreateVouchersRequest = createVoucherQueue.length;
    const numOfUpdateVouchersRequest = updateVoucherQueue.length;
    const createVouchersData = createVoucherQueue.splice(0, numOfCreateVouchersRequest);
    const updateVouchersData = updateVoucherQueue.splice(0, numOfUpdateVouchersRequest);

    console.log("🔨 Creating extrinsics for all requests ...");

    const tx: SubmittableExtrinsic<"promise", ISubmittableResult>[] = [];

    for (const data of createVouchersData) {
      const voucherIssue = await api.voucher.issue(
        data.userAddress,
        Number(envVars.INIT_VOUCHER_BALANCE) * ONE_TOKEN,
        Number(envVars.INIT_VOUCHER_BLOCKS_DURATION),
        data.contractsAddress
      );
      data.voucherId = voucherIssue.voucherId;

      tx.push(voucherIssue.extrinsic);
    }

    for (const data of updateVouchersData) {
      if (data.expired) {
        const extrinsic = renewVoucherAmountOfBlocksExtrinsic(
          api,
          data.userAddress,
          data.voucherAddress,
          Number(envVars.BLOCKS_TO_RENEW_VOUCHER)
        );
        
        tx.push(extrinsic);
      }

      if (data.addTokens) {
        const extrinsic = addTokensToVoucherExtrinsic(
          api,
          data.userAddress, 
          data.voucherAddress,
          Number(envVars.TOKENS_TO_ADD_TO_VOUCHER)
        )

        tx.push(extrinsic);
      }
    }

    const batch = api.tx.utility.forceBatch(tx);

    console.log(`🚀 Processing the batch of ${tx.length} requests...`);

    await submitBatch(keyring, batch);

    console.log("✅ All extrinsics sent!");

    createVouchersData.forEach(({res, voucherId}) => {
      res.json({
        message: "Voucher created",
        voucherId
      });
    });

    updateVouchersData.forEach(({res, voucherAddress}) => {
      res.json({
        message: "voucher updated",
        voucherId: voucherAddress
      })
    });
  }
}


async function main() {
  const app = express();
  app.use(express.json());
  app.use(cors());
  
  const api = await GearApi.create({
    providerAddress: envVars.NETWORK
  });
  const keyring = await GearKeyring.fromMnemonic(
    envVars.SPONSOR_MNEMONIC,
    envVars.SPONSOR_NAME
  );
  const createVoucherQueue: CreateVoucherRequest[] = [];
  const updateVoucherQueue: UpdateVoucherRequest[] = [];
  
  app.use(
    "/vouchers", 
    voucherRoutes(
      api,
      createVoucherQueue,
      updateVoucherQueue
    )
  );
  
  const PORT = envVars.PORT || 3000;
  
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
    batchProcessor(api, keyring, createVoucherQueue, updateVoucherQueue);
  });
}

main();