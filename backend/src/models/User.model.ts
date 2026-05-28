import { Schema, model, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";
import { ROLES, Role } from "../constants/roles";

export interface IUser extends Document {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  role: Role;
  avatar?: { url: string; publicId?: string };
  isVerified: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  tokenVersion: number;
  comparePassword: (raw: string) => Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email"],
    },
    phone: { type: String, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.USER, index: true },
    avatar: {
      url: { type: String },
      publicId: { type: String },
    },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    lastLoginAt: { type: Date },
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (raw: string) {
  return bcrypt.compare(raw, this.password);
};

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.tokenVersion;
    delete ret.__v;
    return ret;
  },
});

export const User: Model<IUser> = model<IUser>("User", userSchema);
