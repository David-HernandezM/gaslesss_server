import { GearApi } from "@gear-js/api";
import { vi } from "vitest";

export const mockIssue = vi.fn().mockReturnValue({ extrinsic: 'extrinsic_create' });
export const mockUpdate = vi.fn().mockReturnValue('extrinsic_update');
export const mockBatch = vi.fn().mockReturnValue('batched_tx');
export const mockGetDetails = vi.fn().mockResolvedValue(null);

export const mockGearApi = {
  voucher: {
    issue: mockIssue,
    update: mockUpdate,
    getDetails: mockGetDetails
  },
  tx: {
    utility: {
      batch: mockBatch
    }
  }
} as unknown as GearApi;
