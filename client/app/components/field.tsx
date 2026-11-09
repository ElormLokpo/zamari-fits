import { input, label } from "../constants"

export function Field({
  name,
  title,
  multiline = false,
  hint,
  ...props
}: {
  name: string;
  title: string;
  multiline?: boolean;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement & HTMLTextAreaElement>) {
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
          className={input}
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input id={name} name={name} className={input} {...props} />
      )}
      {hint && <p className="text-muted mt-1.5 text-sm">{hint}</p>}
    </div>
  );
}
