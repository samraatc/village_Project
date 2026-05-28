import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/ApiResponse";
import { Settings } from "../models/Settings.model";
import { env } from "../config/env";

/** Returns settings with env-fallback values for the configurable single village. */
async function getEffectiveSettings() {
  const doc = await Settings.getSingleton();
  return {
    ...doc.toObject(),
    villageName: doc.villageName || env.VILLAGE_NAME,
    villageTagline: doc.villageTagline || env.VILLAGE_TAGLINE,
    district: doc.district || env.VILLAGE_DISTRICT,
    state: doc.state || env.VILLAGE_STATE,
    country: doc.country || env.VILLAGE_COUNTRY,
    pincode: doc.pincode || env.VILLAGE_PINCODE,
    contactEmail: doc.contactEmail || env.VILLAGE_CONTACT_EMAIL,
    contactPhone: doc.contactPhone || env.VILLAGE_CONTACT_PHONE,
    officeAddress: doc.officeAddress || env.VILLAGE_OFFICE_ADDRESS,
    latitude: doc.latitude ?? (env.VILLAGE_LATITUDE ? Number(env.VILLAGE_LATITUDE) : undefined),
    longitude: doc.longitude ?? (env.VILLAGE_LONGITUDE ? Number(env.VILLAGE_LONGITUDE) : undefined),
    contributionLargeAmountThreshold: env.CONTRIBUTION_LARGE_AMOUNT_THRESHOLD,
  };
}

export const settingsController = {
  publicGet: asyncHandler(async (_req: Request, res: Response) => {
    const settings = await getEffectiveSettings();
    ApiResponse.ok(res, settings, "Village settings");
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const doc = await Settings.getSingleton();
    Object.assign(doc, req.body);
    await doc.save();
    ApiResponse.ok(res, await getEffectiveSettings(), "Settings updated");
  }),
};
