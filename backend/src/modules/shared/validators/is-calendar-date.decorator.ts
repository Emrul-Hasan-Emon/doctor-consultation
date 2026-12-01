import { registerDecorator, ValidationOptions } from 'class-validator';
import { isValidDate } from '../utils/date';

/** `YYYY-MM-DD` naming a day that exists: not 2026-02-30. */
export function IsCalendarDate(options?: ValidationOptions) {
  return (target: object, propertyName: string) =>
    registerDecorator({
      name: 'isCalendarDate',
      target: target.constructor,
      propertyName,
      options: {
        message: `${propertyName} must be a real date written YYYY-MM-DD`,
        ...options,
      },
      validator: {
        validate: (value: unknown) =>
          typeof value === 'string' && isValidDate(value),
      },
    });
}
