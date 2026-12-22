import crypto from "crypto";
import jwt from "jsonwebtoken";
import { AccessTokenModel } from "../models";

interface TokenPayload {
  tid: string;
  exp: number;
  permissions: string[];
}

// How long a token's database state is trusted before it is read again. Deleting a token through the API
// forgets it at once; the delay only matters for changes made directly in the database.
const ACTIVE_CACHE_MS = 60 * 1000;

export class TokenUtils {
  private static activeCache = new Map<string, { expiresAt: number; checkedAt: number }>();

  static generateAccessToken(tokenId: string, expiresAtStr: Date, permissions: string[]): string {
    const expiresAt = new Date(expiresAtStr);

    const payload: TokenPayload = {
      tid: tokenId,
      // JWT expiry is in seconds, not milliseconds.
      exp: Math.floor(expiresAt.getTime() / 1000),
      permissions: permissions,
    };
    const TOKEN_SECRET = process.env.TOKEN_SECRET;

    if (TOKEN_SECRET === undefined) throw new Error("TOKEN_SECRET is undefined");

    return jwt.sign(payload, TOKEN_SECRET);
  }

  static verifyAndDecodeAccessToken(token: string): TokenPayload | null {
    try {
      const TOKEN_SECRET = process.env.TOKEN_SECRET;
      if (TOKEN_SECRET === undefined) throw new Error("TOKEN_SECRET is undefined");

      const decoded = jwt.verify(token, TOKEN_SECRET) as TokenPayload;
      return decoded;
    } catch (error) {
      return null;
    }
  }

  // A valid signature is not enough: the token must still exist, not be deleted and not be past its
  // expiry date in the database. Tokens created before the expiry fix carry exp in milliseconds, which
  // jwt.verify never treats as expired, so the expiry date in the database is the one that counts.
  static async isActive(tokenId: string): Promise<boolean> {
    const now = Date.now();
    let entry = this.activeCache.get(tokenId);
    if (!entry || now - entry.checkedAt > ACTIVE_CACHE_MS) {
      const dbToken = await AccessTokenModel.findOne({ tokenId, isValid: true }, { expiresAt: 1 }).lean();
      if (!dbToken) {
        this.activeCache.delete(tokenId);
        return false;
      }
      entry = { expiresAt: new Date(dbToken.expiresAt).getTime(), checkedAt: now };
      this.activeCache.set(tokenId, entry);
    }
    return entry.expiresAt > now;
  }

  static forget(tokenId: string): void {
    this.activeCache.delete(tokenId);
  }

  static generateTokenId(): string {
    return crypto.randomBytes(16).toString("hex");
  }
}
