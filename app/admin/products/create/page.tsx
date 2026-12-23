import FormInput from '@/components/form/FormInput'
import { SubmitButton } from '@/components/form/Buttons'
import FormContainer from '@/components/form/FormContainer'
import { createProductAction } from '@/utils/actions'
import ImageInput from '@/components/form/ImageInput'
import PriceInput from '@/components/form/PriceInput'
import TextAreaInput from '@/components/form/TextAreaInput'
import CheckboxInput from '@/components/form/CheckboxInput'
import SelectInput from '@/components/form/SelectInput'
import { PRODUCT_CATEGORIES } from '@/utils/constants'

function CreateProduct() {
  return (
    <section>
      <h1 className="text-2xl font-semibold mb-8 capitalize">create product</h1>
      <div className="border p-8 rounded-md">
        <FormContainer action={createProductAction}>
          <div className="grid gap-4 md:grid-cols-2 my-4">
            <FormInput type="text" name="name" label="product name" />
            <FormInput type="text" name="company" label="company" />
            <PriceInput />
            <FormInput
              type="number"
              name="stock"
              label="stock"
              defaultValue="12"
            />
            <SelectInput
              name="category"
              label="category"
              defaultValue="women"
              options={[...PRODUCT_CATEGORIES]}
            />
            <FormInput
              type="text"
              name="sizes"
              label="sizes"
              placeholder="S, M, L, XL"
              defaultValue="S, M, L, XL"
            />
            <ImageInput />
          </div>
          <TextAreaInput name="description" labelText="product description" />
          <div className="mt-6">
            <CheckboxInput name="featured" label="featured" />
          </div>

          <SubmitButton text="Create Product" className="mt-8" />
        </FormContainer>
      </div>
    </section>
  )
}
export default CreateProduct
