import { getTableConfig } from 'drizzle-orm/pg-core';
import { USER_LIMITS } from '../../common/constants.js';
import { userIdentities, userRole, users } from './users.schema.js';

describe('users table', () => {
  const config = getTableConfig(users);
  const column = (name: string) => config.columns.find((c) => c.name === name);

  it('has the user fields', () => {
    expect(config.columns.map((c) => c.name).sort()).toEqual(
      [
        'created_at',
        'email',
        'email_verified',
        'first_name',
        'id',
        'image_url',
        'last_name',
        'password_hash',
        'role',
        'updated_at',
      ].sort(),
    );
  });

  it('works for Google-only accounts: no password, no last name needed', () => {
    expect(column('password_hash')?.notNull).toBe(false);
    expect(column('last_name')?.notNull).toBe(false);
    expect(column('first_name')?.notNull).toBe(true);
    expect(column('email')?.notNull).toBe(true);
  });

  it('fits long emails and front-end name lengths', () => {
    expect(USER_LIMITS).toEqual({ name: 50, email: 254 });
    expect(column('first_name')?.getSQLType()).toBe('varchar(50)');
    expect(column('email')?.getSQLType()).toBe('varchar(254)');
  });

  it('starts unverified, as a plain user', () => {
    expect(column('email_verified')?.default).toBe(false);
    expect(column('role')?.default).toBe('user');
    expect(userRole.enumValues).toEqual(['admin', 'user']);
  });

  it('stores times with time zone', () => {
    expect(column('created_at')?.getSQLType()).toBe('timestamp with time zone');
    expect(column('updated_at')?.getSQLType()).toBe('timestamp with time zone');
  });

  it('allows one account per email, ignoring letter case', () => {
    const index = config.indexes.find((i) => i.config.name === 'users_email_lower_unique');
    expect(index?.config.unique).toBe(true);
  });
});

describe('user_identities table', () => {
  const config = getTableConfig(userIdentities);

  it('links one provider account (provider + subject) to one user', () => {
    expect(config.primaryKeys[0].columns.map((c) => c.name)).toEqual(['provider', 'subject']);
  });

  it('is removed with its user', () => {
    expect(config.foreignKeys[0].onDelete).toBe('cascade');
  });
});
