import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Biscotti cialde catalog migration', () => {
  const sql = readFileSync('drizzle/migrations/0023_casetta_biscotti_cialde.sql', 'utf8');

  it('adds only the independent active 700-cent product at order 101, idempotently', () => {
    expect(sql.trim()).toBe("INSERT INTO public.casetta_products(id,label,price_cents,sort_order,active) VALUES ('biscotti_cialde','Biscotti cialde',700,101,true) ON CONFLICT(id) DO NOTHING;");
  });
});