import { test, expect } from '@fixtures/test-options';
import { ENV } from '@utils/env';
import { MESSAGES } from '@data/constants';
import { registerInput, uniqueEmail, validPassword } from '@data/test-data';

test.describe('Auth API @api @auth', () => {
  test('CD-API-AUTH-01 registers a new user @smoke', async ({ api }) => {
    const res = await api.register(registerInput({ userEmail: uniqueEmail('api') }));
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.message).toBe(MESSAGES.registeredSuccessfully);
  });

  test('CD-API-AUTH-02 logs in with valid credentials @smoke', async ({ api }) => {
    const res = await api.login(ENV.user.email, ENV.user.password);
    const body = await res.json();

    expect(res.status()).toBe(200);
    expect(body.token).toBeTruthy();
    expect(body.userId).toBeTruthy();
    expect(body.message).toBe(MESSAGES.loginSuccessfully);
  });

  test('CD-API-AUTH-03 rejects a wrong password @negative', async ({ api }) => {
    const res = await api.login(ENV.user.email, 'DefinitelyWrong1!');
    const body = await res.json();

    expect(res.status()).toBe(400);
    expect(body.message).toBe(MESSAGES.incorrectCredentials);
  });

  test('CD-API-AUTH-04 rejects an unknown email @negative', async ({ api }) => {
    const res = await api.login(uniqueEmail('ghost'), validPassword());
    const body = await res.json();

    expect(res.status()).toBe(400);
    expect(body.message).toBe(MESSAGES.incorrectCredentials);
  });

  test('CD-API-AUTH-05 rejects a missing password @negative', async ({ api }) => {
    const res = await api.loginWith({ userEmail: ENV.user.email });
    const body = await res.json();

    expect(res.status()).toBe(400);
    expect(body.message).toBe(MESSAGES.passwordRequired);
  });

  test('CD-API-AUTH-06 rejects an already-registered email @negative', async ({ api }) => {
    const res = await api.register(registerInput({ userEmail: ENV.user.email }));
    const body = await res.json();

    expect(res.status()).toBe(400);
    expect(body.message).toBe(MESSAGES.emailAlreadyExists);
  });

  test('CD-API-AUTH-07 rejects an invalid email format @negative', async ({ api }) => {
    const res = await api.register(registerInput({ userEmail: 'not-an-email' }));
    const body = await res.json();

    expect(res.status()).toBe(422);
    expect(body.error).toBe(MESSAGES.validation.invalidEmail);
  });

  test('CD-API-AUTH-08 rejects a password shorter than 8 chars @negative', async ({ api }) => {
    const res = await api.register(
      registerInput({
        userEmail: uniqueEmail('shortpw'),
        userPassword: '123',
        confirmPassword: '123',
      }),
    );
    const body = await res.json();

    expect(res.status()).toBe(422);
    expect(body.error).toBe(MESSAGES.validation.shortPassword);
  });

  test('CD-API-AUTH-09 rejects a mobile that is not 10 digits @negative', async ({ api }) => {
    const res = await api.register(
      registerInput({ userEmail: uniqueEmail('shortmob'), userMobile: '123' }),
    );
    const body = await res.json();

    expect(res.status()).toBe(422);
    expect(body.error).toBe(MESSAGES.validation.mobileLength);
  });

  test('CD-API-AUTH-10 rejects a missing first name @negative', async ({ api }) => {
    const res = await api.register(
      registerInput({ userEmail: uniqueEmail('noname'), firstName: '' }),
    );
    const body = await res.json();

    expect(res.status()).toBe(422);
    expect(body.error).toBe(MESSAGES.validation.firstNameRequired);
  });

  // BUG-001: the API never compares userPassword against confirmPassword.
  test('CD-API-AUTH-11 [BUG-001] accepts mismatched confirm password @negative', async ({
    api,
  }) => {
    const res = await api.register(
      registerInput({ userEmail: uniqueEmail('mismatch'), confirmPassword: 'Totally@Different9' }),
    );
    const body = await res.json();

    // Observed (buggy) behavior: registration succeeds despite the mismatch.
    expect(res.status()).toBe(200);
    expect(body.message).toBe(MESSAGES.registeredSuccessfully);
  });

  // BUG-004: the API ignores the "18 or older" consent flag.
  test('CD-API-AUTH-12 [BUG-004] ignores the 18+ consent flag @negative', async ({ api }) => {
    const res = await api.register(
      registerInput({ userEmail: uniqueEmail('no18'), required: false }),
    );
    const body = await res.json();

    // Observed (buggy) behavior: registration succeeds without the consent.
    expect(res.status()).toBe(200);
    expect(body.message).toBe(MESSAGES.registeredSuccessfully);
  });
});
