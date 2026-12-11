import { FastifyRequest, FastifyReply } from 'fastify'
import { UnauthorizedError } from '../errors/http-errors'

export async function jwtAuthGuard(request: FastifyRequest, reply: FastifyReply) {
    try {
        const token = extractToken(request)
        if (!token) {
            throw new UnauthorizedError('Authorization token is required')
        }

        request.user = await request.server.keycloakAuth.verifyRequest(request)
    } catch (error: any) {
        throw new UnauthorizedError('Invalid or expired token', error.message)
    }
}

export function extractToken(request: FastifyRequest): string | null {
    const authHeader = request.headers.authorization
    if (!authHeader) {
        return null
    }

    const parts = authHeader.split(' ')
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return null
    }

    return parts[1]
}

export function getTokenPayload(request: FastifyRequest): any {
    return request.user
}
