const {
  createApplicationSchema, updateApplicationSchema, registerSchema, statusSchema, listQuerySchema,
} = require('../../src/validators/schemas');

describe('application schemas', () => {
  test('accepts a minimal valid application', () => {
    expect(createApplicationSchema.safeParse({ company: 'Acme', role: 'SDE Intern' }).success).toBe(true);
  });

  test('requires company and role, and trims them', () => {
    expect(createApplicationSchema.safeParse({ company: '  ', role: 'x' }).success).toBe(false);
    expect(createApplicationSchema.parse({ company: ' Acme ', role: ' Dev ' })).toMatchObject({ company: 'Acme', role: 'Dev' });
  });

  test('rejects unknown status and bad links', () => {
    expect(createApplicationSchema.safeParse({ company: 'A', role: 'B', status: 'ghosted' }).success).toBe(false);
    expect(createApplicationSchema.safeParse({ company: 'A', role: 'B', link: 'not a url' }).success).toBe(false);
    expect(createApplicationSchema.safeParse({ company: 'A', role: 'B', link: '' }).success).toBe(true);
  });

  test('empty date string becomes null; real dates are parsed', () => {
    expect(createApplicationSchema.parse({ company: 'A', role: 'B', deadline: '' }).deadline).toBeNull();
    expect(createApplicationSchema.parse({ company: 'A', role: 'B', deadline: '2026-12-20' }).deadline).toBeInstanceOf(Date);
    expect(createApplicationSchema.safeParse({ company: 'A', role: 'B', deadline: 'soon' }).success).toBe(false);
  });

  test('strips fields the client must not set (e.g. user)', () => {
    const parsed = createApplicationSchema.parse({ company: 'A', role: 'B', user: 'someone-else' });
    expect(parsed.user).toBeUndefined();
  });

  test('update allows partial bodies but not empty ones', () => {
    expect(updateApplicationSchema.safeParse({ notes: 'hi' }).success).toBe(true);
    expect(updateApplicationSchema.safeParse({}).success).toBe(false);
  });

  test('status and list query schemas', () => {
    expect(statusSchema.safeParse({ status: 'interview' }).success).toBe(true);
    expect(statusSchema.safeParse({ status: 'nope' }).success).toBe(false);
    expect(listQuerySchema.parse({}).sort).toBe('newest');
  });
});

describe('registerSchema', () => {
  const ok = { name: 'Pooja', email: 'POOJA@Example.com', password: 'abcd1234' };
  test('normalises email and accepts a good password', () => {
    expect(registerSchema.parse(ok).email).toBe('pooja@example.com');
  });
  test.each([['short1'], ['allletters'], ['12345678']])('rejects weak password %s', (password) => {
    expect(registerSchema.safeParse({ ...ok, password }).success).toBe(false);
  });
});
