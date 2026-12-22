import { describe, expect, it } from 'vitest';
import { createHash, randomUUID } from 'node:crypto';
import { businessDate, businessDateRange } from '../src/utilities/business-time.js';
import { hashValue } from '../src/utilities/hash.js';
import { HttpError } from '../src/utilities/http-error.js';
import {
  activeSchema,
  idParams,
  listOptions,
  listQuerySchema,
  listResult,
  moneySchema,
} from '../src/utilities/list-query.js';
import { emailSchema, passwordSchema, profileSchema } from '../src/modules/auth/auth.validators.js';
import { categoryCreate, categoryUpdate } from '../src/modules/categories/categories.validators.js';
import { customerCreate, customerUpdate } from '../src/modules/customers/customers.validators.js';
import { employeeCreate, employeeUpdate } from '../src/modules/employees/employees.validators.js';
import { adjustmentSchema } from '../src/modules/inventory/inventory.validators.js';
import { invoiceCreate, keyParams } from '../src/modules/invoices/invoices.validators.js';
import { productCreate, productUpdate } from '../src/modules/products/products.validators.js';
import {
  promotionCreate,
  promotionUpdate,
} from '../src/modules/promotions/promotions.validators.js';
import { productReportQuery, revenueQuery } from '../src/modules/reports/reports.validators.js';
import { saleInput } from '../src/modules/sales/sales.validators.js';

describe('Backend utilities', () => {
  it('formats business dates in Asia/Ho_Chi_Minh timezone', () => {
    expect(businessDate(new Date('2026-12-31T16:59:59.999Z'))).toBe('2026-12-31');
    expect(businessDate(new Date('2026-12-31T17:00:00.000Z'))).toBe('2027-01-01');
  });

  it('builds inclusive-exclusive UTC ranges for Vietnam business days and rejects invalid input', () => {
    const range = businessDateRange('2026-12-31', '2026-12-31');
    expect(range.gte.toISOString()).toBe('2026-12-30T17:00:00.000Z');
    expect(range.lt.toISOString()).toBe('2026-12-31T17:00:00.000Z');

    for (const [from, to] of [
      ['2027-01-02', '2027-01-01'],
      ['invalid', '2027-01-01'],
      ['2027-01-01', 'invalid'],
    ]) {
      expect(() => businessDateRange(from, to)).toThrowError(HttpError);
      try {
        businessDateRange(from, to);
      } catch (error) {
        expect(error.status).toBe(400);
        expect(error.code).toBe('INVALID_RANGE');
      }
    }
  });

  it('hashes JSON values deterministically with SHA-256', () => {
    const value = { total: '150000', items: [{ sku: 'VP-B001', quantity: 2 }] };
    const expected = createHash('sha256').update(JSON.stringify(value)).digest('hex');
    expect(hashValue(value)).toBe(expected);
    expect(hashValue(value)).toMatch(/^[a-f0-9]{64}$/);
    expect(hashValue({ ...value, total: '150001' })).not.toBe(expected);
  });

  it('constructs HttpError with status, code, message and optional fieldErrors', () => {
    const plain = new HttpError(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
    expect(plain).toBeInstanceOf(Error);
    expect(plain.status).toBe(404);
    expect(plain.code).toBe('NOT_FOUND');
    expect(plain.message).toBe('Không tìm thấy dữ liệu.');
    expect(plain.fieldErrors).toBeUndefined();

    const fieldErrors = { name: ['Bắt buộc nhập'] };
    const detailed = new HttpError(400, 'VALIDATION_ERROR', 'Dữ liệu không hợp lệ.', fieldErrors);
    expect(detailed.fieldErrors).toEqual(fieldErrors);
  });

  it('validates list query schemas and computes pagination options/results', () => {
    expect(idParams.safeParse({ id: randomUUID() }).success).toBe(true);
    expect(idParams.safeParse({ id: 'not-a-uuid' }).success).toBe(false);

    expect(moneySchema.safeParse('0').success).toBe(true);
    expect(moneySchema.safeParse('123456789012345678').success).toBe(true);
    expect(moneySchema.safeParse('1234567890123456789').success).toBe(false);
    expect(moneySchema.safeParse('-100').success).toBe(false);
    expect(moneySchema.safeParse('100.5').success).toBe(false);

    expect(activeSchema.safeParse('true').success).toBe(true);
    expect(activeSchema.safeParse('false').success).toBe(true);
    expect(activeSchema.safeParse(undefined).success).toBe(true);
    expect(activeSchema.safeParse('yes').success).toBe(false);

    const schema = listQuerySchema(['name', 'price'], 'name');
    expect(schema.parse({})).toEqual({
      q: '',
      page: 1,
      pageSize: 20,
      sortBy: 'name',
      sortOrder: 'desc',
    });
    const parsed = schema.parse({
      q: '  sổ tay  ',
      page: '3',
      pageSize: '20',
      sortBy: 'price',
      sortOrder: 'asc',
    });
    expect(parsed).toEqual({
      q: 'sổ tay',
      page: 3,
      pageSize: 20,
      sortBy: 'price',
      sortOrder: 'asc',
    });
    expect(schema.safeParse({ sortBy: 'passwordHash' }).success).toBe(false);
    expect(schema.safeParse({ page: '0' }).success).toBe(false);
    expect(schema.safeParse({ pageSize: '101' }).success).toBe(false);

    expect(listOptions(parsed)).toEqual({
      skip: 40,
      take: 20,
      orderBy: [{ price: 'asc' }, { id: 'asc' }],
    });
    expect(listResult([], 0, { page: 1, pageSize: 20 }).pagination.totalPages).toBe(1);
    expect(listResult(['a'], 41, { page: 2, pageSize: 20 }).pagination).toEqual({
      page: 2,
      pageSize: 20,
      total: 41,
      totalPages: 3,
    });
  });
});

describe('Input validators', () => {
  it('validates auth and employee fields including UTF-8 password byte length', () => {
    expect(emailSchema.parse('Manager@Example.COM')).toBe('manager@example.com');
    expect(emailSchema.safeParse('not-an-email').success).toBe(false);

    expect(passwordSchema.safeParse('a'.repeat(9)).success).toBe(false);
    expect(passwordSchema.safeParse('a'.repeat(10)).success).toBe(true);
    expect(passwordSchema.safeParse('é'.repeat(36)).success).toBe(true);
    expect(passwordSchema.safeParse('é'.repeat(37)).success).toBe(false);

    expect(profileSchema.parse({ name: '  Nguyễn An  ' })).toEqual({ name: 'Nguyễn An' });
    expect(profileSchema.safeParse({ name: 'Nguyễn An', role: 'MANAGER' }).success).toBe(false);

    expect(
      employeeCreate.parse({
        name: '  Trần Bình  ',
        email: 'STAFF@EXAMPLE.COM',
        password: 'StrongPassword1',
      }),
    ).toEqual({
      name: 'Trần Bình',
      email: 'staff@example.com',
      password: 'StrongPassword1',
    });
    expect(employeeUpdate.safeParse({}).success).toBe(false);
    expect(employeeUpdate.safeParse({ role: 'MANAGER' }).success).toBe(false);
  });

  it('normalizes customer phone numbers and validates category/customer updates', () => {
    expect(
      customerCreate.parse({
        name: '  Khách hàng A  ',
        phone: '+84 (901) 234-567',
      }),
    ).toEqual({
      name: 'Khách hàng A',
      phone: '0901234567',
      email: null,
      address: '',
    });
    expect(customerCreate.parse({ name: 'Khách lẻ' }).phone).toBeNull();
    expect(
      customerCreate.safeParse({ name: 'Khách quốc tế', phone: '+65 6123 4567' }).data.phone,
    ).toBe('+6561234567');
    expect(customerCreate.safeParse({ name: 'Sai SĐT', phone: '1234567' }).success).toBe(false);
    expect(customerUpdate.safeParse({}).success).toBe(false);

    expect(categoryCreate.parse({ name: '  Văn phòng phẩm  ' })).toEqual({
      name: 'Văn phòng phẩm',
      description: '',
    });
    expect(categoryCreate.safeParse({ name: 'Đồ', extra: true }).success).toBe(false);
    expect(categoryUpdate.safeParse({}).success).toBe(false);
    expect(categoryUpdate.safeParse({ isActive: false }).success).toBe(true);
  });

  it('validates product SKU normalization, price limit and strict updates', () => {
    const categoryId = randomUUID();
    expect(
      productCreate.parse({
        sku: '  vp-b01.a_2  ',
        name: '  Bút bi xanh  ',
        categoryId,
        price: '12000',
      }),
    ).toEqual({
      sku: 'VP-B01.A_2',
      name: 'Bút bi xanh',
      description: '',
      unit: 'Cái',
      categoryId,
      price: '12000',
      lowStockThreshold: 10,
    });
    expect(
      productCreate.safeParse({ sku: 'VP B01!', name: 'Bút bi', categoryId, price: '1000' })
        .success,
    ).toBe(false);
    expect(
      productCreate.safeParse({
        sku: 'VP-01',
        name: 'Bút bi',
        categoryId,
        price: '1000000000000',
      }).success,
    ).toBe(false);
    expect(productUpdate.safeParse({}).success).toBe(false);
    expect(productUpdate.safeParse({ stock: 5 }).success).toBe(false);
  });

  it('validates promotion types, decimal precision and date boundaries', () => {
    const base = {
      code: '  sale_10  ',
      name: 'Ưu đãi tháng 12',
      discountType: 'PERCENT',
      discountValue: '12.50',
      startsAt: '2026-12-01T00:00:00+07:00',
      endsAt: '2026-12-31T23:59:59+07:00',
    };
    expect(promotionCreate.parse(base)).toEqual({
      ...base,
      code: 'SALE_10',
      minSubtotal: '0',
      maxDiscount: null,
      isActive: true,
    });
    expect(promotionCreate.safeParse({ ...base, discountValue: '0' }).success).toBe(false);
    expect(promotionCreate.safeParse({ ...base, discountValue: '100.01' }).success).toBe(false);
    expect(
      promotionCreate.safeParse({
        ...base,
        discountType: 'FIXED',
        discountValue: '1000.5',
      }).success,
    ).toBe(false);
    expect(
      promotionCreate.safeParse({ ...base, endsAt: base.startsAt }).success,
    ).toBe(false);
    expect(
      promotionCreate.safeParse({ ...base, endsAt: '2026-11-30T23:59:59+07:00' }).success,
    ).toBe(false);
    expect(promotionUpdate.safeParse({}).success).toBe(false);
  });

  it('validates inventory adjustments, sales items, invoice payments and report queries', () => {
    const productId = randomUUID();
    const quoteHash = 'a'.repeat(64);

    expect(adjustmentSchema.safeParse({ productId, delta: 5, reason: 'Nhập hàng' }).success).toBe(
      true,
    );
    expect(adjustmentSchema.safeParse({ productId, delta: -5, reason: 'Hư hỏng' }).success).toBe(
      true,
    );
    for (const invalid of [
      { productId, delta: 0, reason: 'Nhập hàng' },
      { productId, delta: 1.5, reason: 'Nhập hàng' },
      { productId, delta: 1000001, reason: 'Nhập hàng' },
      { productId, delta: -1000001, reason: 'Hư hỏng' },
      { productId, delta: 1, reason: 'ab' },
    ]) {
      expect(adjustmentSchema.safeParse(invalid).success).toBe(false);
    }

    expect(saleInput.safeParse({ items: [] }).success).toBe(false);
    expect(
      saleInput.safeParse({
        items: [
          { productId, quantity: 1 },
          { productId, quantity: 2 },
        ],
      }).success,
    ).toBe(false);
    expect(
      saleInput.safeParse({ items: [{ productId, quantity: 1 }], total: '1' }).success,
    ).toBe(false);

    expect(
      invoiceCreate.safeParse({
        items: [{ productId, quantity: 1 }],
        quoteHash,
        payment: { method: 'CASH', cashReceived: '100000' },
      }).success,
    ).toBe(true);
    expect(
      invoiceCreate.parse({
        items: [{ productId, quantity: 1 }],
        quoteHash,
        payment: { method: 'BANK_TRANSFER', confirmed: true },
      }).payment.transferReference,
    ).toBe('');
    expect(
      invoiceCreate.safeParse({
        items: [{ productId, quantity: 1 }],
        quoteHash,
        payment: { method: 'BANK_TRANSFER', confirmed: false },
      }).success,
    ).toBe(false);
    expect(
      invoiceCreate.safeParse({
        items: [{ productId, quantity: 1 }],
        quoteHash: 'A'.repeat(64),
        payment: { method: 'CASH', cashReceived: '100000' },
      }).success,
    ).toBe(false);
    expect(keyParams.safeParse({ key: randomUUID() }).success).toBe(true);
    expect(keyParams.safeParse({ key: 'invalid-key' }).success).toBe(false);

    expect(revenueQuery.parse({})).toEqual({ groupBy: 'day' });
    expect(revenueQuery.safeParse({ groupBy: 'week' }).success).toBe(false);
    expect(revenueQuery.safeParse({ from: '2026-13-01' }).success).toBe(false);
    expect(productReportQuery.parse({}).sortBy).toBe('quantity');
    expect(productReportQuery.safeParse({ sortBy: 'price' }).success).toBe(false);
  });
});
