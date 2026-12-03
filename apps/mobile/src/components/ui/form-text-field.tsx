import { type ComponentProps } from 'react';
import { type Control, Controller, type FieldValues, type Path } from 'react-hook-form';

import { TextField } from '@/components/ui/text-field';

type FormTextFieldProps<TValues extends FieldValues, TTransformed extends FieldValues> = Omit<
  ComponentProps<typeof TextField>,
  'value' | 'onChangeText' | 'onBlur' | 'error'
> & {
  /** Accepts forms whose schema transforms values (input and output types differ). */
  control: Control<TValues, unknown, TTransformed>;
  name: Path<TValues>;
};

/** TextField bound to a React Hook Form field, showing that field's validation message. */
export function FormTextField<
  TValues extends FieldValues,
  TTransformed extends FieldValues = TValues,
>({ control, name, ...textFieldProps }: FormTextFieldProps<TValues, TTransformed>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          {...textFieldProps}
          value={field.value ?? ''}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
