/**
 * 通用HTTP客户端
 * 提供统一的请求拦截、错误处理和重试机制
 */

const DEFAULT_TIMEOUT = 15000;
const MAX_RETRIES = 2;

interface RequestConfig extends RequestInit {
  timeout?: number;
  retries?: number;
}

class HttpError extends Error {
  status: number;
  statusText: string;

  constructor(status: number, statusText: string, message?: string) {
    super(message || `HTTP ${status}: ${statusText}`);
    this.status = status;
    this.statusText = statusText;
    this.name = 'HttpError';
  }
}

function timeoutPromise<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new HttpError(408, 'Request Timeout', '请求超时')), ms)
    ),
  ]);
}

async function request<T>(url: string, config: RequestConfig = {}): Promise<T> {
  const { timeout = DEFAULT_TIMEOUT, retries = MAX_RETRIES, ...fetchConfig } = config;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await timeoutPromise(fetch(url, fetchConfig), timeout);

      if (!response.ok) {
        throw new HttpError(response.status, response.statusText);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        return (await response.json()) as T;
      }
      return (await response.text()) as unknown as T;
    } catch (error) {
      lastError = error as Error;

      // 不重试的情况：4xx 客户端错误（除408/429外）
      if (error instanceof HttpError && error.status >= 400 && error.status < 500) {
        if (error.status !== 408 && error.status !== 429) {
          throw error;
        }
      }

      // 最后一次尝试，直接抛出
      if (attempt === retries) {
        throw error;
      }

      // 指数退避重试
      await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
    }
  }

  throw lastError || new Error('未知错误');
}

export const httpClient = {
  get: <T>(url: string, config?: RequestConfig) => request<T>(url, { ...config, method: 'GET' }),
  post: <T>(url: string, body: unknown, config?: RequestConfig) =>
    request<T>(url, {
      ...config,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...config?.headers },
      body: JSON.stringify(body),
    }),
};

export { HttpError };
