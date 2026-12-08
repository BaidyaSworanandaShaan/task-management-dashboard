import { env } from './env'

/** Field-level errors returned by the API, keyed by form field name. */
type FieldErrors = Record<string, string[] | undefined>

type QueryValue = string | number | boolean | undefined | null
type QueryParams = Record<string, QueryValue | readonly QueryValue[]>

/** Every API failure becomes an ApiError; status 0 means no response. */
export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors?: FieldErrors

  constructor(message: string, options: { status: number; fieldErrors?: FieldErrors; cause?: unknown }) {
    super(message, { cause: options.cause })
    this.name = 'ApiError'
    this.status = options.status
    this.fieldErrors = options.fieldErrors
  }

  get isNetworkError() {
    return this.status === 0
  }

  /** Not `isNotFound`: TanStack Router treats that as its own notFound(). */
  get isNotFoundError() {
    return this.status === 404
  }

  /** 4xx errors are caused by the request itself — retrying won't help. */
  get isClientError() {
    return this.status >= 400 && this.status < 500
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError

/** Generous timeout: free-tier hosts can take a while to wake from sleep. */
const REQUEST_TIMEOUT_MS = 60_000

function buildUrl(path: string, params?: QueryParams) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params ?? {})) {
    const values = Array.isArray(value) ? value : [value]
    for (const v of values) {
      if (v !== undefined && v !== null && v !== '') search.append(key, String(v))
    }
  }
  const query = search.toString()
  return `${env.apiUrl}${path}${query ? `?${query}` : ''}`
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function toApiError(status: number, body: unknown): ApiError {
  const payload = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {}
  const message =
    typeof payload.message === 'string'
      ? payload.message
      : `Something went wrong (status ${status}). Please try again.`
  const fieldErrors =
    typeof payload.fieldErrors === 'object' && payload.fieldErrors !== null
      ? (payload.fieldErrors as FieldErrors)
      : undefined
  return new ApiError(message, { status, fieldErrors })
}

interface ApiResponse<T> {
  data: T
  headers: Headers
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  params?: QueryParams
  body?: unknown
  /** Provided by TanStack Query so superseded requests are cancelled. */
  signal?: AbortSignal
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  const { method = 'GET', params, body, signal } = options
  const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  let response: Response
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: combinedSignal,
    })
  } catch (error) {
    // Aborted by the caller; rethrow as is.
    if (signal?.aborted) throw error
    if (timeoutSignal.aborted) {
      throw new ApiError('The server took too long to respond. Please try again.', { status: 0, cause: error })
    }
    throw new ApiError('Unable to reach the server. Check your connection and try again.', {
      status: 0,
      cause: error,
    })
  }

  const data = await parseBody(response)
  if (!response.ok) throw toApiError(response.status, data)

  // The response is trusted to match T.
  return { data: data as T, headers: response.headers }
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: 'PATCH', body }),
  delete: <T = void>(path: string) => request<T>(path, { method: 'DELETE' }),
}
