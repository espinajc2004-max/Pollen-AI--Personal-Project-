import 'reflect-metadata';
import { Environment, validate } from './env.validation.js';

const required = {
  DATABASE_URL: 'postgres://u:p@localhost:5432/edu',
  JWT_SECRET: 'test-only-jwt-secret-of-at-least-32-bytes',
};

describe('env validate()', () => {
  it('uses local defaults for everything else', () => {
    expect(validate(required)).toMatchObject({
      NODE_ENV: Environment.Development,
      PORT: 3001,
      FRONTEND_URL: 'http://localhost:3000',
      API_URL: 'http://localhost:3001',
    });
  });

  it('reads and converts env strings', () => {
    expect(
      validate({
        ...required,
        NODE_ENV: 'production',
        PORT: '4000',
        FRONTEND_URL: 'https://edu.example.com',
        SMTP_URL: 'smtps://u:p@smtp.example.com',
      }),
    ).toMatchObject({ NODE_ENV: 'production', PORT: 4000, FRONTEND_URL: 'https://edu.example.com' });
  });

  it('requires SMTP_URL in production only (development prints the links to the log)', () => {
    expect(() => validate({ ...required, NODE_ENV: 'production' })).toThrow('SMTP_URL');
    expect(validate(required).SMTP_URL).toBeUndefined();
    expect(() => validate({ ...required, SMTP_URL: 'http://smtp.example.com' })).toThrow('SMTP_URL');
    expect(validate({ ...required, NODE_ENV: 'production', RESEND_API_KEY: 're_test123' }).SMTP_URL).toBeUndefined();
    expect(() => validate({ ...required, RESEND_API_KEY: 'sk_test' })).toThrow('RESEND_API_KEY');
  });

  it.each(['EDU-PLATFORM', 'Edu <no-at-sign>'])('rejects MAIL_FROM=%j (no email address)', (MAIL_FROM) => {
    expect(() => validate({ ...required, MAIL_FROM })).toThrow('MAIL_FROM');
  });

  it.each(['EDU-PLATFORM <onboarding@resend.dev>', 'no-reply@example.com'])('accepts MAIL_FROM=%j', (MAIL_FROM) => {
    expect(validate({ ...required, MAIL_FROM }).MAIL_FROM).toBe(MAIL_FROM);
  });

  it.each(['abc', '0', '70000', '3001.5'])('rejects PORT=%s', (PORT) => {
    expect(() => validate({ ...required, PORT })).toThrow('PORT');
  });

  it('rejects an unknown NODE_ENV', () => {
    expect(() => validate({ ...required, NODE_ENV: 'staging' })).toThrow('NODE_ENV');
  });

  it.each(['DATABASE_URL', 'JWT_SECRET'])('requires %s', (name) => {
    const { [name as keyof typeof required]: _, ...rest } = required;
    expect(() => validate(rest)).toThrow(name);
  });

  it.each(['postgres://u:p@localhost:5432/edu', 'postgresql://u:p@db.example.com:6543/postgres'])(
    'accepts DATABASE_URL=%s',
    (DATABASE_URL) => {
      expect(validate({ ...required, DATABASE_URL }).DATABASE_URL).toBe(DATABASE_URL);
    },
  );

  it.each(['', 'mysql://u:p@localhost/edu', 'localhost:5432'])('rejects DATABASE_URL=%j', (DATABASE_URL) => {
    expect(() => validate({ ...required, DATABASE_URL })).toThrow('DATABASE_URL');
  });

  it('rejects a JWT_SECRET shorter than 32 characters', () => {
    expect(() => validate({ ...required, JWT_SECRET: 'too-short' })).toThrow('JWT_SECRET');
  });

  it.each(['FRONTEND_URL', 'API_URL'])('rejects a %s without http(s)', (name) => {
    expect(() => validate({ ...required, [name]: 'localhost:3000' })).toThrow(name);
  });
});
