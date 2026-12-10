"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaginationParams = getPaginationParams;
function getPaginationParams(query, defaultPage = 1, defaultLimit = 20, maxLimit = 100) {
    const parsePositiveInteger = (value, fallback) => {
        const parsed = Number(value);
        return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
    };
    const page = parsePositiveInteger(query.page, defaultPage);
    const limit = Math.min(parsePositiveInteger(query.limit, defaultLimit), maxLimit);
    return {
        page,
        limit,
        offset: (page - 1) * limit,
    };
}
