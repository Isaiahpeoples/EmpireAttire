import { Label } from '@/components/ui/label'

type SelectInputProps = {
  name: string
  label: string
  defaultValue?: string
  options: { value: string; label: string }[]
}

function SelectInput({
  name,
  label,
  defaultValue,
  options,
}: SelectInputProps) {
  return (
    <div className="mb-2">
      <Label htmlFor={name} className="capitalize">
        {label}
      </Label>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue}
        required
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export default SelectInput
