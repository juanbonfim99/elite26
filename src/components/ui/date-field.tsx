'use client';
// import React from 'react'; // Não usado
import {
  DateField as AriaDateField,
  DateFieldProps as AriaDateFieldProps,
  DateInput as AriaDateInput,
  DateInputProps,
  DateSegment,
  DateValue,
  ValidationResult,
} from 'react-aria-components';
import { Description, FieldError, Label } from './field';
import { cn } from '@/lib/utils';
import './date-field.css';

export interface DateFieldProps<T extends DateValue>
  extends AriaDateFieldProps<T> {
  label?: string;
  description?: string;
  errorMessage?: string | ((validation: ValidationResult) => string);
}

export function DateField<T extends DateValue>({
  label,
  description,
  errorMessage,
  ...props
}: DateFieldProps<T>) {
  return (
    <AriaDateField
      {...props}
      className={cn('flex flex-col gap-1', props.className)}
    >
      {label && <Label>{label}</Label>}
      <DateInput>
        {(segment) => <DateSegment segment={segment} />}
      </DateInput>
      {description && <Description>{description}</Description>}
      {errorMessage && (
        <FieldError>
          {typeof errorMessage === 'function' ? errorMessage({} as ValidationResult) : errorMessage}
        </FieldError>
      )}
    </AriaDateField>
  );
}

export function DateInput(props: DateInputProps) {
  return (
    <AriaDateInput
      className="react-aria-DateInput"
      {...props}
    >
      {(segment) => <DateSegment segment={segment} />}
    </AriaDateInput>
  );
}

export { DateSegment };
