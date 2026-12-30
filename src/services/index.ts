import type { BazarApi } from './api'
import { mockApi } from './mock/mockApi'

/** Swap this line for your HTTP client when the backend exists. */
export const api: BazarApi = mockApi
