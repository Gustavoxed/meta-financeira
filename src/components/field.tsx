import { useId, type ComponentProps } from "react";

type FieldProps = Omit<ComponentProps<"input">, "id" | "className"> & {
  label: string;
  error?: string;
};

export function Field({ label, error, ...input }: FieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        {...input}
        id={id}
        className="mt-1 block h-11 w-full rounded-md border border-control bg-white px-3 aria-invalid:border-danger"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
