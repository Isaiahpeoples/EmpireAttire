type CheckboxInputProps = {
  name: string
  label: string
  defaultChecked?: boolean
}

export default function CheckboxInput({
  name,
  label,
  defaultChecked = false,
}: CheckboxInputProps) {
  return (
    <div className="flex items-center space-x-2">
      <input
        id={name}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-primary"
      />
      <label
        htmlFor={name}
        className="text-sm leading-none capitalize"
      >
        {label}
      </label>
    </div>
  )
}
