import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MAX_CART_QUANTITY } from '@/utils/constants'

export enum Mode {
  SingleProduct = 'singleProduct',
  CartItem = 'cartItem',
}

type SelectProductAmountProps = {
  mode: Mode.SingleProduct
  amount: number
  setAmount: (value: number) => void
  max?: number
}

type SelectCartItemAmountProps = {
  mode: Mode.CartItem
  amount: number
  setAmount: (value: number) => Promise<void>
  isLoading: boolean
  max?: number
}

function SelectProductAmount(
  props: SelectProductAmountProps | SelectCartItemAmountProps
) {
  const { mode, amount, setAmount } = props
  const cartItem = mode === Mode.CartItem
  const max = Math.min(props.max || MAX_CART_QUANTITY, MAX_CART_QUANTITY)

  return (
    <>
      <h4 className="mb-2">Amount</h4>
      <Select
        defaultValue={amount.toString()}
        onValueChange={(value) => setAmount(Number(value))}
        disabled={cartItem ? props.isLoading : false}
      >
        <SelectTrigger
          className={cartItem ? 'w-[100px]' : 'w-[150px]'}
          aria-label="Quantity"
        >
          <SelectValue placeholder={amount} />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: Math.max(max, 1) }, (_, index) => {
            const selectValue = (index + 1).toString()
            return (
              <SelectItem key={index} value={selectValue}>
                {selectValue}
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
    </>
  )
}
export default SelectProductAmount
