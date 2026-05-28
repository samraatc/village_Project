import { Schema, model, Document, Model } from "mongoose";

export interface ISettings extends Document {
  _id: string;
  villageName: string;
  villageTagline?: string;
  description?: string;
  district?: string;
  state?: string;
  country?: string;
  pincode?: string;
  contactEmail?: string;
  contactPhone?: string;
  officeAddress?: string;
  latitude?: number;
  longitude?: number;
  logo?: { url: string; publicId?: string };
  favicon?: { url: string; publicId?: string };
  primaryColor?: string;
  socials?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    ogImage?: string;
  };
  features?: {
    commentsEnabled: boolean;
    updateRequestsEnabled: boolean;
    publicContributionsEnabled: boolean;
  };
  updatedAt: Date;
  createdAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    villageName: { type: String, required: true, default: "Greenfield Village" },
    villageTagline: String,
    description: String,
    district: String,
    state: String,
    country: { type: String, default: "India" },
    pincode: String,
    contactEmail: String,
    contactPhone: String,
    officeAddress: String,
    latitude: Number,
    longitude: Number,
    logo: { url: String, publicId: String },
    favicon: { url: String, publicId: String },
    primaryColor: { type: String, default: "#b45a3c" },
    socials: {
      facebook: String,
      twitter: String,
      instagram: String,
      youtube: String,
    },
    seo: {
      metaTitle: String,
      metaDescription: String,
      keywords: [String],
      ogImage: String,
    },
    features: {
      commentsEnabled: { type: Boolean, default: true },
      updateRequestsEnabled: { type: Boolean, default: true },
      publicContributionsEnabled: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Enforce singleton — only one settings document
settingsSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) doc = await this.create({});
  return doc;
};

export interface SettingsModel extends Model<ISettings> {
  getSingleton(): Promise<ISettings>;
}

export const Settings = model<ISettings, SettingsModel>("Settings", settingsSchema);
