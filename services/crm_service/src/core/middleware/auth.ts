import { FastifyRequest } from "fastify";
import { UnauthorizedError } from "../errors/http-errors";

export const validateHeadersAuth = (req: FastifyRequest): string => {
  const header: string | undefined = req.headers.authorization;
  if (!header) {
    throw new UnauthorizedError('Authorization token is required');
  }
  const [scheme, accessToken] = header!.split(" ");
  if (scheme?.toLowerCase() !== 'bearer' || !accessToken) {
    throw new UnauthorizedError('Bearer token is required');
  }
  return accessToken;
};

export const verifyToken = async (
  request: FastifyRequest
): Promise<boolean> => {
  try {
    validateHeadersAuth(request);
    await request.server.keycloakAuth.verifyRequest(request);
    return true;
  } catch (err) {
    if (err instanceof UnauthorizedError) throw err;
    throw new UnauthorizedError('Invalid or expired Keycloak token');
  }
};

export default { verifyToken };
