import { mockGearApi } from '../mocks/gearApi.mock';
import { describe, it, expect } from "vitest";
import initVouchersRoute from "../../routes/vouchers";
import request from "supertest";
import express from 'express';

describe("POST-ERROR /vouchers/create-voucher", () => {
  const app = express();
  app.use(express.json());
  const createQueue: any[] = [];
  const updateQueue: any[] = [];

  app.use('/vouchers', initVouchersRoute(mockGearApi, createQueue, updateQueue));

  it('Invalid body - returns 400', async () => {
    const res = await request(app).post('/vouchers/create-voucher').send({});
    expect(res.statusCode).toBe(400);
  });
});

describe("POST-ERROR /vouchers/update-voucher", () => {
  const app = express();
  app.use(express.json());
  const createQueue: any[] = [];
  const updateQueue: any[] = [];

  app.use('/vouchers', initVouchersRoute(mockGearApi, createQueue, updateQueue));

  it('Invalid body - returns 400', async () => {
    const res = await request(app).post('/vouchers/create-voucher').send({});
    expect(res.statusCode).toBe(400);
  });

  it('Voucher does not exists - returns 400', async () => {
    const res = await request(app).post('/vouchers/create-voucher').send({
        userAddress: '0x6e58ecabe92da5b10ed54ae2afa24428d44979a047b90b2da3acd3dd7476a451',
        voucherAddress: '0x6e58ecabe92da5b10ed54ae2afa24428d44979a047b90b2da3acd3dd7476a451'
    });
    expect(res.statusCode).toBe(400);
  });
});