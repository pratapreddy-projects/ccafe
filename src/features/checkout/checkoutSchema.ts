import { z } from 'zod'
import { MAX_TABLE_NUMBER } from '@/constants/orders'
import { PAYMENT_METHOD_INFO } from '@/constants/payment'
import type { AppliedCoupon, CartItem } from '@/types/cart.types'
import { ORDER_TYPES, PAYMENT_METHODS, type CreateOrderPayload, type OrderDetails } from '@/types/order.types'
import { calculateDeliveryCharge, estimatePrepMinutes } from '@/utils/pricing'
import { isTimeSlot } from '@/utils/time'

export const MOBILE_REGEX = /^[6-9]\d{9}$/
export const PINCODE_REGEX = /^\d{6}$/
/** Delivery radius for the demo store (Bengaluru). */
export const SERVICEABLE_PINCODE_PREFIX = '560'

const text = (max: number) => z.string().trim().max(max, `Must be ${max} characters or fewer`)

export const checkoutSchema = z
  .object({
    orderType: z.enum(ORDER_TYPES),
    paymentMethod: z.enum(PAYMENT_METHODS),
    customerName: text(60),
    mobile: text(10),
    email: text(120),
    tableNumber: text(3),
    servingTime: text(5),
    pickupTime: text(5),
    specialInstructions: text(240),
    line1: text(120),
    line2: text(120),
    landmark: text(80),
    city: text(60),
    pincode: text(6),
    deliveryInstructions: text(240),
    preferredTime: text(5),
  })
  .superRefine((values, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })

    if (values.customerName.length < 2) issue('customerName', 'Please enter your name')

    if (!PAYMENT_METHOD_INFO[values.paymentMethod].availableFor.includes(values.orderType)) {
      issue('paymentMethod', 'This payment method is not available for the selected order type')
    }

    if (values.orderType !== 'dine-in' && !MOBILE_REGEX.test(values.mobile)) {
      issue('mobile', 'Enter a valid 10-digit Indian mobile number')
    }

    switch (values.orderType) {
      case 'dine-in': {
        const table = Number(values.tableNumber)
        if (!Number.isInteger(table) || table < 1 || table > MAX_TABLE_NUMBER) {
          issue('tableNumber', `Table number must be between 1 and ${MAX_TABLE_NUMBER}`)
        }
        if (!isTimeSlot(values.servingTime)) issue('servingTime', 'Choose a serving time')
        break
      }
      case 'takeaway': {
        if (!isTimeSlot(values.pickupTime)) issue('pickupTime', 'Choose a pickup time')
        if (values.email && !z.email().safeParse(values.email).success) issue('email', 'Enter a valid email address')
        break
      }
      case 'delivery': {
        if (values.line1.length < 5) issue('line1', 'Enter your flat / house number and street')
        if (values.city.length < 2) issue('city', 'Enter your city')
        if (!PINCODE_REGEX.test(values.pincode)) issue('pincode', 'Enter a valid 6-digit pincode')
        else if (!values.pincode.startsWith(SERVICEABLE_PINCODE_PREFIX)) {
          issue('pincode', 'Sorry, we currently deliver only within Bengaluru (560xxx)')
        }
        if (!isTimeSlot(values.preferredTime)) issue('preferredTime', 'Choose a delivery time')
        break
      }
    }
  })

export type CheckoutFormValues = z.input<typeof checkoutSchema>

/** Maps the flat form into the strongly-typed order details for the selected order type. */
export const buildOrderDetails = (values: CheckoutFormValues, items: readonly CartItem[], subtotalAfterDiscount: number): OrderDetails => {
  switch (values.orderType) {
    case 'dine-in':
      return {
        type: 'dine-in',
        customerName: values.customerName.trim(),
        tableNumber: Number(values.tableNumber),
        servingTime: values.servingTime,
        specialInstructions: values.specialInstructions.trim(),
      }
    case 'takeaway':
      return {
        type: 'takeaway',
        customerName: values.customerName.trim(),
        mobile: values.mobile,
        email: values.email.trim(),
        pickupTime: values.pickupTime,
        estimatedPrepMinutes: estimatePrepMinutes(items),
        specialInstructions: values.specialInstructions.trim(),
      }
    case 'delivery':
      return {
        type: 'delivery',
        customerName: values.customerName.trim(),
        mobile: values.mobile,
        address: {
          line1: values.line1.trim(),
          line2: values.line2.trim(),
          landmark: values.landmark.trim(),
          city: values.city.trim(),
          pincode: values.pincode,
        },
        deliveryInstructions: values.deliveryInstructions.trim(),
        preferredTime: values.preferredTime,
        deliveryCharge: calculateDeliveryCharge('delivery', subtotalAfterDiscount),
      }
  }
}

export const buildCreateOrderPayload = (
  values: CheckoutFormValues,
  items: CartItem[],
  coupon: AppliedCoupon | null,
  subtotalAfterDiscount: number,
): CreateOrderPayload => ({
  items,
  orderType: values.orderType,
  paymentMethod: values.paymentMethod,
  details: buildOrderDetails(values, items, subtotalAfterDiscount),
  couponCode: coupon?.code ?? null,
})
