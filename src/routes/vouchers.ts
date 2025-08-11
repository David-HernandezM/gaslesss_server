import express, { Request, Response } from "express";
import { createVoucherSchema, updateVoucherSchema } from "../validators/varaVouchers";
import { CreateVoucherRequest, UpdateVoucherRequest } from "../models/voucherRequest";
import { GearApi, GearKeyring, HexString } from "@gear-js/api";
import { balanceOf, voucherIsExpired } from "../utils";
import { z } from "zod";
import envVars from "../validators/envVars";

export default function initVouchersRoute(
    api: GearApi, 
    createVoucherQueue: CreateVoucherRequest[],
    updateVoucherQueue: UpdateVoucherRequest[]
) {
    const router = express.Router();

    router.post("/voucher-test", async (req: Request, res: Response) => {
        // const parse = createVoucherSchema.safeParse(req.body);

        // if (!parse.success) {
        //     return res.status(400).json({
        //         error: "Invalid data",
        //         details: parse.error.issues
        //     });
        // }

        console.log(req.body);

        // return;

        const { userAddress, contractsAddress } = req.body;

        const voucherIssue = await api.voucher.issue(
            userAddress as HexString,
            Number(envVars.INIT_VOUCHER_BALANCE) * 1e12,
            Number(envVars.INIT_VOUCHER_BLOCKS_DURATION),
            contractsAddress as HexString[]
        );

        const keyringPair = await GearKeyring.fromMnemonic(
            envVars.SPONSOR_MNEMONIC,
            envVars.SPONSOR_NAME
        );

        const batch = api.tx.utility.forceBatch([voucherIssue.extrinsic]);

        // const failedCalls: { index: number, error: string }[] = [];
        const failedCalls: { index: string, error: string }[] = [];

        console.log("Se mandara a firmar el voucher");

        await batch.signAndSend(keyringPair, ({ status, events }) => {
            if (status.isInBlock) {
                console.log("La transaccion esta en bloque!");
            }
            if (status.isFinalized) {
                // console.log(events);
                for (const { event } of events) {
                    if (event.section === 'utility') {
                        const [index, data] = event.data;

                        console.log(data);

                        if (event.method === 'ItemFailed') {
                            // let readableError = '';
                            // if (error?.isModule) {
                            //     const decoded = event.registry.findMetaError(error.asModule);
                            //     const { section, name, docs } = decoded;
                            //     readableError = `${section}.${name} – ${docs.join(' ')}`;
                            // } else {
                            //     readableError = error.toString();
                            // }

                            // console.warn(`❌ Transacción ${index.toNumber()} falló: ${readableError}`);
                            failedCalls.push({
                                index: JSON.stringify(index.toHuman()),
                                // error: readableError
                                error: "xd"//JSON.stringify(error.toHuman())
                            });
                        }
                    }
                }

                if (failedCalls.length > 0) {
                    res.status(400).json({
                        message: "HUBO ERRORES!!",
                        details: JSON.stringify(failedCalls)
                    })
                    console.error("Algunas transacciones fallaron:", failedCalls);
                } else {
                    console.log("✅ Todas las transacciones se ejecutaron correctamente");
                    res.send("TODO BIEN!!");
                }
            }
        })
    });

    router.post("/create-voucher", async (req: Request, res: Response) => {
        const parse = createVoucherSchema.safeParse(req.body);

        if (!parse.success) {
            return res.status(400).json({
                error: "Invalid data",
                details: parse.error.issues
            });
        }

        const { userAddress, contractsAddress } = parse.data;

        const request: CreateVoucherRequest = {
            userAddress: userAddress as HexString,
            contractsAddress: contractsAddress as HexString[],
            voucherId: null,
            res
        };

        createVoucherQueue.push(request);
    });

    router.post("/update-voucher", async (req: Request, res: Response) => {
        const parse = updateVoucherSchema.safeParse(req.body);

        if (!parse.success) {
            return res.status(400).json({
                error: "Invalid data",
                details: z.treeifyError(parse.error).errors
            });
        }

        const userAddress = parse.data.userAddress as HexString;
        const voucherAddress = parse.data.voucherAddress as HexString;

        const voucherData = await api.voucher.getDetails(
            userAddress,
            voucherAddress
        );

        if (!voucherData) {
            return res.status(400).json({
                error: "Voucher error",
                details: "Voucher does not exists"
            });
        }

        const expired = await voucherIsExpired(
            api,
            userAddress,
            voucherAddress
        );

        const addTokens = (await balanceOf(api, voucherAddress)) <= Number(envVars.MIN_VOUCHER_BALANCE);

        if(!(expired || addTokens)) {
            res.json({
                message: "voucher is updated",
                voucherId: voucherAddress
            });
            return;
        }

        const request: UpdateVoucherRequest = {
            userAddress,
            voucherAddress,
            expired,
            addTokens,
            res
        };

        updateVoucherQueue.push(request);
    });

    return router;
}

