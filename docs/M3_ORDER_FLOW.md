# M3 order flow — design note (2026-12-03)

Order channel stays WhatsApp. Orders are saved to Supabase BEFORE the WhatsApp redirect
(owner v2 brief), with a unique order_no. No payment gateway is implemented or claimed.

## Payment: manual wallets, owner-confirmed (owner direction 2026-12-03 04:20)
Checkout shows a clean international-style payment selector: radio cards with brand
labeling, one per method. Two manual-transfer methods plus COD:

- InstaPay (payment_method='instapay'), owner-supplied receiving details:
  - Link:   https://ipn.eg/S/salaheldin00/instapay/6n2LJU
  - Handle: salaheldin00@instapay
  - QR:     assets/img/instapay-qr.webp (his own share card)
  - Stored in settings.payment_instapay (public) — checkout renders link/handle/QR from there.
- Vodafone Cash (payment_method='vodafone_cash'), owner-supplied 2026-12-03, verbatim:
  - Wallet: 01064690927 (distinct from his WhatsApp 201121025926 - never merge them)
  - Stored in settings.payment_vodafone_cash (public, enabled:true).
- كاش عند الاستلام (payment_method='cod').

NO card payment UI: a QR alone cannot accept Visa; real card acceptance needs a gateway
(Paymob merchant account), a separate later step the owner has kept OFF. No fake Visa
button. feature_flags keeps paymob_enabled:false and orders_enabled:false until the flow
is proven.

## Flow
1. Customer builds cart, fills delivery details, picks a payment radio card
   (InstaPay / Vodafone Cash when enabled / COD).
2. Edge Function create-order validates cart server-side (prices, coupon, shapes),
   snapshots prices into order_items, creates the order (status='new',
   payment_status='unpaid'), returns order_no.
3. If a manual wallet: the confirmation screen shows that wallet's details
   (InstaPay: link/handle/QR + note_ar) and asks the customer to transfer, then send the
   transfer receipt on WhatsApp. The receipt arrives on WhatsApp as a normal message.
4. The WhatsApp order message (his verbatim template) gains one payment line, e.g.:
   "طريقة الدفع: تحويل InstaPay على salaheldin00@instapay (هبعت صورة التحويل هنا)"
   or "طريقة الدفع: فودافون كاش على <number> (هبعت صورة التحويل هنا)" or
   "طريقة الدفع: كاش عند الاستلام". Wallet details verbatim, display-only.
5. Admin marks payment_status: unpaid → awaiting_confirmation (customer says paid /
   receipt received) → paid (owner verified the transfer in his bank/wallet app). The
   order is NEVER auto-confirmed; no webhook exists or is claimed. Paymob stays OFF.

## Hard rules (from Main, 2026-12-03 04:19 and 04:20)
- Display only; no gateway integration; never claim online payment is implemented.
- Order status/payment changes are manual owner actions in the admin dashboard.
- InstaPay details and the Vodafone Cash number change only with his explicit
  instruction (they are his receiving accounts).
- Both manual wallets work as manual-transfer + WhatsApp receipt; he confirms manually.
