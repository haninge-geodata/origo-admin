import { TokenUtils } from "@/utils/accessTokenUtils";
import { Request, Response, NextFunction } from "express";

export const checkPermission = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authorizationHeader = req.headers["authorization"];
    const token = Array.isArray(authorizationHeader)
      ? authorizationHeader[0]?.split(" ")[1]
      : authorizationHeader?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    const decodedToken = TokenUtils.verifyAndDecodeAccessToken(token);
    if (!decodedToken) {
      return res.status(401).json({ error: "Invalid token" });
    }

    try {
      if (!decodedToken.tid || !(await TokenUtils.isActive(decodedToken.tid))) {
        return res.status(401).json({ error: "Token expired or revoked" });
      }
    } catch (error) {
      console.error(`[${new Date().toISOString()}] Could not check access token: ${error}`);
      return res.status(500).json({ error: "Could not check token" });
    }

    if (decodedToken.permissions.includes("*")) {
      return next();
    }

    if (decodedToken.permissions.includes(requiredPermission)) {
      return next();
    }

    // Check for wildcard permissions
    const [method, path] = requiredPermission.split(":");
    const wildcardPermissions = [
      `${method}:*`,
      `*:${path}`,
      `*:/${path.split("/")[1]}/*`, // Allows access to all sub-routes
    ];

    for (const wildcardPerm of wildcardPermissions) {
      if (decodedToken.permissions.includes(wildcardPerm)) {
        return next();
      }
    }

    res.status(403).json({ error: "Insufficient permissions" });
  };
};
