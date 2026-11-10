import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHmac, randomInt, } from "node:crypto";
import { promisify } from "node:util";
import { sign, verify } from "hono/jwt";
import { env } from "../config/env";

import { zValidator } from "@hono/zod-validator";
import type { ZodType } from "zod";


export function fail(status: ContentfulStatusCode, message: string): never {
    throw new HTTPException(status, { message });
}



const scrypt = promisify(scryptCallback) as unknown as (
    password: string,
    salt: Buffer,
    keylen: number,
) => Promise<Buffer>;


export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16);
    const key = await scrypt(password, salt, 64);
    return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
    const [saltHex, keyHex] = stored.split(":");
    if (!saltHex || !keyHex) return false;
    const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
    return timingSafeEqual(key, Buffer.from(keyHex, "hex"));
}


export type OtpPurpose = "register" | "reset";

const TEN_MINUTES = 600;


export function generateCode(): string {
    return randomInt(100000, 1000000).toString();
}


export async function sendOtp(phone: string, purpose: OtpPurpose) {


    const code = generateCode();

    console.log(phone, `Your code is ${code}. It expires in 10 minutes.`);
}


export async function checkOtp(phone: string, purpose: OtpPurpose, code: string) {

    return true;
}


export const SESSION_COOKIE = "session";
export const SESSION_SECONDS = 60 * 60 * 24 * 7; 

export type Session = { id: string; role: "customer" | "admin" };

export async function createSessionToken(session: Session) {
    const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
    return sign(
        { sub: session.id, role: session.role, exp: expires },
        env.JWT_SECRET,
        "HS256",
    );
}


export async function readSessionToken(
    token: string | undefined,
): Promise<Session | null> {
    if (!token) return null;
    try {
        const payload = await verify(token, env.JWT_SECRET, "HS256");
        return {
            id: String(payload.sub),
            role: payload.role === "admin" ? "admin" : "customer",
        };
    } catch {
        return null;
    }
}


export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");

  let national: string; 
  if (digits.startsWith("233") && digits.length === 12) national = digits.slice(3);
  else if (digits.startsWith("0") && digits.length === 10) national = digits.slice(1);
  else return null;

  return `+233${national}`;
}



export function validateJson<T extends ZodType>(schema: T) {
  return zValidator("json", schema, (result, c) => {
    if (!result.success) {
      return c.json(
        { error: result.error.issues[0]?.message ?? "Invalid request." },
        400,
      );
    }
  });
}


export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}


export const WEIGHTS = { view: 1, request: 10, unitSold: 25 };

export type DemandInput = {
  views: number;
  requests: number; 
  unitsSold: number;
};

export function demandScore({ views, requests, unitsSold }: DemandInput): number {
  return views * WEIGHTS.view + requests * WEIGHTS.request + unitsSold * WEIGHTS.unitSold;
}

export function rankByDemand<T extends DemandInput>(
  rows: T[],
): (T & { score: number })[] {
  return rows
    .map((row) => ({ ...row, score: demandScore(row) }))
    .sort((a, b) => b.score - a.score);
}



export const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45", "46", "47"];
export const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];


export function sortSizes(sizes: string[]): string[] {
  const rank = (size: string) => {
    if (/^\d+(\.\d+)?$/.test(size)) return [0, Number(size)];
    const index = CLOTHING_SIZES.indexOf(size.toUpperCase());
    return index >= 0 ? [1, index] : [2, 0];
  };
  return [...sizes].sort((a, b) => {
    const [groupA = 0, valueA = 0] = rank(a);
    const [groupB = 0, valueB = 0] = rank(b);
    return groupA - groupB || valueA - valueB || a.localeCompare(b);
  });
}
