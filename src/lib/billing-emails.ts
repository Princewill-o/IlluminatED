/** Decides which email, if any, a Stripe event should send. Pure, so it can be tested. */
import type Stripe from "stripe";

import { longDate, money, paymentFailedEmail, receiptEmail, trialStartedEmail, type EmailMessage } from "./email-messages";

export interface BillingEmail extends EmailMessage {
  to: string;
  idempotencyKey: string;
}

const describePrice = (price: Stripe.Price) =>
  `${money(price.unit_amount ?? 0, price.currency)} a ${price.recurring?.interval === "year" ? "year" : "month"}`;

/**
 * One email per real event. A trial start comes from Checkout; every other
 * start comes with its first paid invoice, so nobody gets both. Keys use
 * Stripe's own ids, so webhook retries can't send twice.
 */
export function billingEmail(event: Stripe.Event, sub: Stripe.Subscription, item: Stripe.SubscriptionItem, planName: string): BillingEmail | null {
  const plan = planName;
  const price = describePrice(item.price);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const to = session.customer_details?.email ?? session.customer_email;
    if (!to || sub.status !== "trialing" || !sub.trial_end) return null;
    return { to, idempotencyKey: `trial-started/${session.id}`, ...trialStartedEmail({ plan, price, trialEnd: longDate(sub.trial_end) }) };
  }

  if (event.type === "invoice.paid") {
    const invoice = event.data.object;
    // A £0 trial invoice isn't a payment.
    if (!invoice.customer_email || invoice.amount_paid <= 0) return null;
    return {
      to: invoice.customer_email,
      idempotencyKey: `receipt/${invoice.id}`,
      ...receiptEmail({
        plan,
        price,
        amount: money(invoice.amount_paid, invoice.currency),
        paidOn: longDate(invoice.status_transitions.paid_at ?? event.created),
        number: invoice.number,
        renews: sub.cancel_at_period_end || sub.status === "canceled" ? null : longDate(item.current_period_end),
        first: invoice.billing_reason === "subscription_create",
      }),
    };
  }

  if (event.type === "invoice.payment_failed") {
    const invoice = event.data.object;
    // A card declined during Checkout is already shown on Stripe's page.
    if (!invoice.customer_email || invoice.billing_reason === "subscription_create") return null;
    return {
      to: invoice.customer_email,
      idempotencyKey: `payment-failed/${invoice.id}/${invoice.attempt_count}`,
      ...paymentFailedEmail({
        plan,
        amount: money(invoice.amount_due, invoice.currency),
        nextTry: invoice.next_payment_attempt ? longDate(invoice.next_payment_attempt) : null,
      }),
    };
  }
  return null;
}
