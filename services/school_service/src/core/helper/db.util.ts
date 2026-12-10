export interface PaginationParams {
  page: number
  limit: number
  offset: number
}

export function getPaginationParams(
  query: Record<string, unknown>,
  defaultPage = 1,
  defaultLimit = 20,
  maxLimit = 100,
): PaginationParams {
  const parsePositiveInteger = (value: unknown, fallback: number) => {
    const parsed = Number(value)
    return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback
  }

  const page = parsePositiveInteger(query.page, defaultPage)
  const limit = Math.min(
    parsePositiveInteger(query.limit, defaultLimit),
    maxLimit,
  )

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  }
}
