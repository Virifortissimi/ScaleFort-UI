import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Strip the separators people naturally type: spaces, dashes, dots and brackets. */
export function compactPhone(value: string): string {
  return value.replace(/[\s\-.()]/g, '');
}

const NIGERIAN_MOBILE = /^(?:\+?234|0)[789][01]\d{8}$/;
const INTERNATIONAL = /^\+?\d{7,15}$/;

/**
 * Nigerian mobile number. Accepts 0803 123 4567, +234 803 123 4567, 2348031234567, with or
 * without spaces/dashes. Empty values pass (combine with Validators.required when needed).
 */
export const nigerianPhoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const raw = (control.value ?? '').toString().trim();
  if (!raw) {
    return null;
  }
  return NIGERIAN_MOBILE.test(compactPhone(raw)) ? null : { phone: true };
};

/** Any plausible phone number, Nigerian or international (7-15 digits, optional leading +). */
export const internationalPhoneValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const raw = (control.value ?? '').toString().trim();
  if (!raw) {
    return null;
  }
  return INTERNATIONAL.test(compactPhone(raw)) ? null : { phone: true };
};
