import { describe, expect, it, vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { env } from '../src/config/env.js';
import {
  csrfProtection,
  publicUserFields,
  requireManager,
  requireOrigin,
} from '../src/middlewares/authenticate.js';
import { errorHandler } from '../src/middlewares/error-handler.js';
import { requireIdempotencyKey, validate } from '../src/middlewares/validate.js';
import { calculateDiscount } from '../src/modules/sales/sales.service.js';
import { Prisma } from '../src/prisma/client.js';
import { HttpError } from '../src/utilities/http-error.js';

function createRequest({ method = 'POST', headers = {}, isJson = true, ...extra } = {}) {
  const normalized = Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]),
  );
  return {
    method,
    get(name) {
      return normalized[name.toLowerCase()];
    },
    is(type) {
      return isJson && type === 'application/json' ? type : false;
    },
    ...extra,
  };
}

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('Error handler middleware', () => {
  it.each([
    [{ code: 'P2002' }, 409, 'DUPLICATE'],
    [{ code: 'P2025' }, 404, 'NOT_FOUND'],
    [{ code: 'P2003' }, 409, 'REFERENCED_DATA'],
    [{ code: 'P2034' }, 503, 'RETRY_LATER'],
    [{ type: 'entity.parse.failed' }, 400, 'INVALID_JSON'],
    [{ type: 'entity.too.large' }, 413, 'REQUEST_TOO_LARGE'],
  ])('maps known error %o to HTTP %i (%s)', (error, status, code) => {
    const response = createResponse();
    errorHandler(error, { id: 'req-123' }, response, vi.fn());
    expect(response.statusCode).toBe(status);
    expect(response.body.code).toBe(code);
    expect(response.body.requestId).toBe('req-123');
  });

  it('preserves HttpError details and masks unexpected internal errors', () => {
    const fieldErrors = { email: 'Email không hợp lệ.' };
    const httpRes = createResponse();
    errorHandler(
      new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu lỗi.', fieldErrors),
      { id: 'req-http' },
      httpRes,
      vi.fn(),
    );
    expect(httpRes.statusCode).toBe(400);
    expect(httpRes.body).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Dữ liệu lỗi.',
      fieldErrors,
      requestId: 'req-http',
    });

    const internalRes = createResponse();
    errorHandler(new Error('sensitive db detail'), { id: 'req-500' }, internalRes, vi.fn());
    expect(internalRes.statusCode).toBe(500);
    expect(internalRes.body.code).toBe('INTERNAL_ERROR');
    expect(internalRes.body.message).not.toContain('sensitive');
    expect(internalRes.body.stack).toBeUndefined();
  });
});

describe('Validation and idempotency middlewares', () => {
  it('stores parsed payload on request.validated and supports custom targets', () => {
    const bodySchema = z.object({ name: z.string().trim() });
    const querySchema = z.object({ page: z.coerce.number().int().default(1) });
    const request = { body: { name: '  Sổ tay  ' }, query: { page: '2' } };
    const next = vi.fn();

    validate(bodySchema)(request, {}, next);
    validate(querySchema, 'query')(request, {}, next);

    expect(next).toHaveBeenCalledTimes(2);
    expect(next).toHaveBeenNthCalledWith(1);
    expect(next).toHaveBeenNthCalledWith(2);
    expect(request.validated).toEqual({ body: { name: 'Sổ tay' }, query: { page: 2 } });
  });

  it('reports nested field paths and root form errors via HttpError', () => {
    const nestedSchema = z.object({
      user: z.object({ name: z.string().min(2, 'Tên quá ngắn.') }),
    });
    const nextNested = vi.fn();
    validate(nestedSchema)({ body: { user: { name: 'A' } } }, {}, nextNested);
    const nestedError = nextNested.mock.calls[0][0];
    expect(nestedError).toBeInstanceOf(HttpError);
    expect(nestedError.status).toBe(400);
    expect(nestedError.code).toBe('VALIDATION_ERROR');
    expect(nestedError.fieldErrors).toEqual({ 'user.name': 'Tên quá ngắn.' });

    const rootSchema = z
      .object({ min: z.number(), max: z.number() })
      .refine((value) => value.min < value.max, 'Giá trị đầu phải nhỏ hơn giá trị cuối.');
    const nextRoot = vi.fn();
    validate(rootSchema)({ body: { min: 10, max: 5 } }, {}, nextRoot);
    expect(nextRoot.mock.calls[0][0].fieldErrors).toEqual({
      form: 'Giá trị đầu phải nhỏ hơn giá trị cuối.',
    });
  });

  it('requires a valid UUID in Idempotency-Key header', () => {
    const key = randomUUID();
    const validReq = createRequest({ headers: { 'Idempotency-Key': key } });
    const next = vi.fn();
    requireIdempotencyKey(validReq, {}, next);
    expect(validReq.idempotencyKey).toBe(key);
    expect(next).toHaveBeenCalledOnce();

    for (const headers of [{}, { 'Idempotency-Key': 'not-a-uuid' }]) {
      const invalidReq = createRequest({ headers });
      expect(() => requireIdempotencyKey(invalidReq, {}, vi.fn())).toThrowError(HttpError);
      try {
        requireIdempotencyKey(invalidReq, {}, vi.fn());
      } catch (error) {
        expect(error.status).toBe(400);
        expect(error.code).toBe('INVALID_KEY');
      }
    }
  });
});

describe('Authorization, origin and CSRF middlewares', () => {
  it('excludes passwordHash from publicUserFields and enforces manager role', () => {
    expect(publicUserFields.passwordHash).toBeUndefined();
    const next = vi.fn();
    requireManager({ user: { role: 'MANAGER' } }, {}, next);
    expect(next).toHaveBeenCalledOnce();

    expect(() => requireManager({ user: { role: 'STAFF' } }, {}, vi.fn())).toThrowError(HttpError);
    try {
      requireManager({ user: { role: 'STAFF' } }, {}, vi.fn());
    } catch (error) {
      expect(error.status).toBe(403);
      expect(error.code).toBe('FORBIDDEN');
    }
  });

  it('enforces allowed Origin and application/json content type', () => {
    const next = vi.fn();
    requireOrigin(createRequest({ headers: { Origin: env.APP_ORIGIN } }), {}, next);
    expect(next).toHaveBeenCalledOnce();

    try {
      requireOrigin(createRequest({ headers: { Origin: 'https://evil.example' } }), {}, vi.fn());
      expect.unreachable();
    } catch (error) {
      expect(error.status).toBe(403);
      expect(error.code).toBe('ORIGIN_REJECTED');
    }

    try {
      requireOrigin(
        createRequest({ headers: { Origin: env.APP_ORIGIN }, isJson: false }),
        {},
        vi.fn(),
      );
      expect.unreachable();
    } catch (error) {
      expect(error.status).toBe(400);
      expect(error.code).toBe('JSON_REQUIRED');
    }
  });

  it('skips CSRF for safe HTTP methods and verifies matching token on writes', () => {
    for (const method of ['GET', 'HEAD', 'OPTIONS']) {
      const next = vi.fn();
      csrfProtection(createRequest({ method }), {}, next);
      expect(next).toHaveBeenCalledOnce();
    }

    const token = 'csrf-token-value-123456';
    const nextWrite = vi.fn();
    csrfProtection(
      createRequest({
        method: 'POST',
        headers: { Origin: env.APP_ORIGIN, 'X-CSRF-Token': token },
        session: { csrfToken: token },
      }),
      {},
      nextWrite,
    );
    expect(nextWrite).toHaveBeenCalledOnce();

    for (const badToken of ['', 'short', 'csrf-token-value-999999']) {
      try {
        csrfProtection(
          createRequest({
            method: 'PATCH',
            headers: { Origin: env.APP_ORIGIN, 'X-CSRF-Token': badToken },
            session: { csrfToken: token },
          }),
          {},
          vi.fn(),
        );
        expect.unreachable();
      } catch (error) {
        expect(error.status).toBe(403);
        expect(error.code).toBe('CSRF_REJECTED');
      }
    }
  });
});

describe('Discount calculation edge cases', () => {
  it.each([
    ['50000', null, '0'],
    ['50000', undefined, '0'],
    ['100', { discountType: 'PERCENT', discountValue: '12.5', maxDiscount: null }, '13'],
    ['99', { discountType: 'PERCENT', discountValue: '0.5', maxDiscount: null }, '0'],
    ['101', { discountType: 'PERCENT', discountValue: '0.5', maxDiscount: null }, '1'],
    ['200000', { discountType: 'FIXED', discountValue: '50000', maxDiscount: '30000' }, '30000'],
    ['20000', { discountType: 'FIXED', discountValue: '50000', maxDiscount: '30000' }, '20000'],
    ['100000', { discountType: 'FIXED', discountValue: '-5000', maxDiscount: null }, '0'],
  ])('computes expected VND discount for subtotal %s', (subtotal, promotion, expected) => {
    expect(calculateDiscount(new Prisma.Decimal(subtotal), promotion).toFixed(0)).toBe(expected);
  });
});
