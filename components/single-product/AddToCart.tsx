'use client'
import { useState } from 'react'
import SelectProductAmount from './SelectProductAmount'
import { Mode } from './SelectProductAmount'
import FormContainer from '../form/FormContainer'
import { SubmitButton } from '../form/Buttons'
import { addToCartAction } from '@/utils/actions'
import { useAuth } from '@clerk/nextjs'
import { ProductSignInButton } from '../form/Buttons'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function AddToCart({
  productId,
  sizes,
  stock,
}: {
  productId: string
  sizes: string[]
  stock: number
}) {
  const availableSizes = sizes.length > 0 ? sizes : ['One Size']
  const [amount, setAmount] = useState(1)
  const [size, setSize] = useState(availableSizes[0])
  const { userId } = useAuth()

  if (stock < 1) {
    return <p className="mt-8 text-destructive font-medium">Out of stock</p>
  }

  return (
    <div className="mt-4">
      {availableSizes.length > 1 || availableSizes[0] !== 'One Size' ? (
        <div className="mb-4">
          <h4 className="mb-2">Size</h4>
          <Select value={size} onValueChange={setSize}>
            <SelectTrigger className="w-[150px]" aria-label="Size">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableSizes.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
      <SelectProductAmount
        mode={Mode.SingleProduct}
        amount={amount}
        setAmount={setAmount}
        max={stock}
      />
      <p className="mt-3 text-sm text-muted-foreground">{stock} in stock</p>
      {userId ? (
        <FormContainer action={addToCartAction}>
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="amount" value={amount} />
          <input type="hidden" name="size" value={size} />
          <SubmitButton text="add to cart" size="default" className="mt-8" />
        </FormContainer>
      ) : (
        <ProductSignInButton />
      )}
    </div>
  )
}
export default AddToCart
