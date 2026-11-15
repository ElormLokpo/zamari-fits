import React from "react";
import { input, label } from "../constants"
import { FieldErrors, Path, UseFormRegister } from "react-hook-form";



export interface IInputProps<T extends Record<string, object | string | number | boolean>> {
  name: Path<T>;
  label?: string;
  register?: UseFormRegister<T>;
  errors?: FieldErrors<T>;
  rules?: Parameters<UseFormRegister<T>>[1];
  helperText?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  inputType?: string;
  multiline?: boolean;
  hint?: string;
}


export const Field = <T extends Record<string, object | string | number | boolean>>({
  name,
  title,
  register,
  errors,
  onChange,
  multiline = false,
  rules,
  id,
  helperText,
  hint,
  ...props
}: IInputProps<T> & React.InputHTMLAttributes<HTMLInputElement & HTMLTextAreaElement>) => {

  const generatedId = React.useId();
  const inputId = id || generatedId;

  const errorMessage = errors?.[name]?.message as string | undefined;
  const hasError = Boolean(errorMessage);

  const registerProps = register ? register(name, rules) : {};



  return (
    <div>
      <label htmlFor={name} className={label}>
        {title}
      </label>
      {multiline ? (
        <textarea
          id={name}
          name={name}
          rows={3}
           {...registerProps}
          className={input}
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={inputId}
          name={name}
          className={input}
          aria-invalid={hasError}
          {...registerProps}
        
          onChange={(e) => {

            onChange?.(e);
          }}

          {...props} />


      )}


      {hasError ? (
        <p className="font-polysans text-xs text-red-600 font-medium">
          {errorMessage}
        </p>
      ) : helperText ? (
        <p className="font-polysans text-xs text-slate-500">{helperText}</p>
      ) : null}
      {hint && <p className="text-muted mt-1.5 text-sm">{hint}</p>}
    </div>
  );
}
