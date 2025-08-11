import { HexString } from "@gear-js/api"
import { Response } from "express"

export type CreateVoucherRequest = {
    userAddress: HexString,
    contractsAddress: HexString[],
    voucherId: null | HexString
    res: Response,
}

export type UpdateVoucherRequest = {
    userAddress: HexString,
    voucherAddress: HexString,
    expired: boolean,
    addTokens: boolean,
    res: Response
}