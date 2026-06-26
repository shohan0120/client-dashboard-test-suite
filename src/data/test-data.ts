import { faker } from '@faker-js/faker';
import type { RegisterInput } from '@models/models';
import { OCCUPATIONS } from '@data/constants';

/** A password that satisfies the API policy (≥ 8 characters). */
export function validPassword(): string {
  return `Client@${faker.string.alphanumeric(4)}1`;
}

/** A unique, clearly-synthetic email so test accounts never collide. */
export function uniqueEmail(prefix = 'qa'): string {
  const stamp = `${Date.now()}${faker.string.alphanumeric(4)}`.toLowerCase();
  return `${prefix}.${stamp}@clientdash-tests.dev`;
}

/** A name guaranteed to satisfy the 3–20 character rule the register API enforces. */
function boundedName(seed: string): string {
  return seed
    .replace(/[^a-zA-Z]/g, '')
    .padEnd(3, 'qa')
    .slice(0, 20);
}

/** A 10-digit mobile number (the register API requires exactly 10 digits). */
export function mobileNumber(): string {
  return faker.string.numeric({ length: 10, allowLeadingZeros: false });
}

/**
 * A complete, valid registration payload. Override any field to exercise a
 * specific validation path (e.g. `{ userEmail: 'not-an-email' }`).
 */
export function registerInput(overrides: Partial<RegisterInput> = {}): RegisterInput {
  const password = validPassword();
  return {
    firstName: boundedName(faker.person.firstName()),
    lastName: boundedName(faker.person.lastName()),
    userEmail: uniqueEmail('reg'),
    userRole: 'customer',
    occupation: faker.helpers.arrayElement(OCCUPATIONS),
    gender: faker.helpers.arrayElement(['Male', 'Female'] as const),
    userMobile: mobileNumber(),
    userPassword: password,
    confirmPassword: password,
    required: true,
    ...overrides,
  };
}
