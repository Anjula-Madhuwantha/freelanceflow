import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

interface SendInvoiceEmailParams {
  to: string
  clientName: string
  invoiceNumber: string
  invoiceId: string
  total: number
  currency: string
  dueDate: string
  fromName: string
  fromEmail: string
}

export async function sendInvoiceEmail(params: SendInvoiceEmailParams) {
  const {
    to, clientName, invoiceNumber, invoiceId,
    total, currency, dueDate, fromName, fromEmail,
  } = params

  const viewUrl = `${process.env.NEXTAUTH_URL}/invoices/${invoiceId}`

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invoiceNumber}</title>
</head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; background:#f8fafc; margin:0; padding:0;">
  <div style="max-width:600px; margin:40px auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.07);">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed); padding:40px 40px 30px;">
      <h1 style="color:#fff; margin:0; font-size:28px; font-weight:800;">FreelanceFlow</h1>
      <p style="color:rgba(255,255,255,0.8); margin:8px 0 0; font-size:14px;">Invoice Ready for Payment</p>
    </div>

    <!-- Body -->
    <div style="padding:40px;">
      <p style="font-size:16px; color:#374151; margin:0 0 8px;">Hello <strong>${clientName}</strong>,</p>
      <p style="font-size:14px; color:#6b7280; margin:0 0 30px; line-height:1.7;">
        ${fromName} has sent you an invoice. Please review and process the payment at your earliest convenience.
      </p>

      <!-- Invoice Card -->
      <div style="background:#f8fafc; border:1px solid #e5e7eb; border-radius:12px; padding:24px; margin-bottom:30px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
          <div>
            <p style="margin:0; font-size:12px; color:#9ca3af; text-transform:uppercase; letter-spacing:1px;">Invoice Number</p>
            <p style="margin:4px 0 0; font-size:18px; font-weight:700; color:#111827;">${invoiceNumber}</p>
          </div>
          <div style="text-align:right;">
            <p style="margin:0; font-size:12px; color:#9ca3af; text-transform:uppercase; letter-spacing:1px;">Amount Due</p>
            <p style="margin:4px 0 0; font-size:24px; font-weight:800; color:#4f46e5;">${new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(total)}</p>
          </div>
        </div>
        <div style="border-top:1px solid #e5e7eb; padding-top:16px;">
          <p style="margin:0; font-size:13px; color:#6b7280;">
            Due Date: <strong style="color:#ef4444;">${new Date(dueDate).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</strong>
          </p>
        </div>
      </div>

      <!-- CTA Button -->
      <div style="text-align:center; margin-bottom:30px;">
        <a href="${viewUrl}"
           style="display:inline-block; background:#4f46e5; color:#fff; text-decoration:none; padding:14px 36px; border-radius:8px; font-weight:600; font-size:15px;">
          View Invoice
        </a>
      </div>

      <p style="font-size:13px; color:#9ca3af; text-align:center; margin:0;">
        Questions? Reply to this email or contact ${fromEmail}
      </p>
    </div>

    <!-- Footer -->
    <div style="background:#f8fafc; border-top:1px solid #e5e7eb; padding:20px 40px; text-align:center;">
      <p style="margin:0; font-size:12px; color:#9ca3af;">
        Sent via FreelanceFlow · ${fromName}
      </p>
    </div>
  </div>
</body>
</html>
  `

  return transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `Invoice ${invoiceNumber} from ${fromName} - ${new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(total)} due`,
    html,
  })
}

interface SendProposalEmailParams {
  to: string
  clientName: string
  proposalTitle: string
  proposalId: string
  totalAmount?: number
  currency?: string
  validUntil?: string
  fromName: string
  fromEmail: string
}

export async function sendProposalEmail(params: SendProposalEmailParams) {
  const {
    to, clientName, proposalTitle, proposalId,
    totalAmount, currency = 'USD', validUntil, fromName, fromEmail,
  } = params

  const viewUrl = `${process.env.NEXTAUTH_URL}/proposals/${proposalId}`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Proposal: ${proposalTitle}</title></head>
<body style="font-family: 'Helvetica Neue', Arial, sans-serif; background:#f8fafc; margin:0; padding:0;">
  <div style="max-width:600px; margin:40px auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.07);">
    <div style="background:linear-gradient(135deg,#059669,#10b981); padding:40px 40px 30px;">
      <h1 style="color:#fff; margin:0; font-size:28px; font-weight:800;">FreelanceFlow</h1>
      <p style="color:rgba(255,255,255,0.8); margin:8px 0 0; font-size:14px;">New Proposal for You</p>
    </div>
    <div style="padding:40px;">
      <p style="font-size:16px; color:#374151;">Hello <strong>${clientName}</strong>,</p>
      <p style="font-size:14px; color:#6b7280; line-height:1.7;">
        ${fromName} has sent you a proposal. Please review it and let them know if you'd like to proceed.
      </p>

      <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:24px; margin:24px 0;">
        <h3 style="margin:0 0 12px; color:#166534;">${proposalTitle}</h3>
        ${totalAmount ? `<p style="margin:0 0 8px; color:#166534; font-size:18px; font-weight:700;">${new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(totalAmount)}</p>` : ''}
        ${validUntil ? `<p style="margin:0; font-size:13px; color:#16a34a;">Valid until: ${new Date(validUntil).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</p>` : ''}
      </div>

      <div style="text-align:center; margin:30px 0;">
        <a href="${viewUrl}" style="display:inline-block; background:#059669; color:#fff; text-decoration:none; padding:14px 36px; border-radius:8px; font-weight:600; font-size:15px;">
          View Proposal
        </a>
      </div>

      <p style="font-size:13px; color:#9ca3af; text-align:center;">
        Questions? Contact ${fromEmail}
      </p>
    </div>
    <div style="background:#f8fafc; border-top:1px solid #e5e7eb; padding:20px 40px; text-align:center;">
      <p style="margin:0; font-size:12px; color:#9ca3af;">Sent via FreelanceFlow · ${fromName}</p>
    </div>
  </div>
</body>
</html>
  `

  return transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `Proposal from ${fromName}: ${proposalTitle}`,
    html,
  })
}

export async function sendPaymentReminderEmail(params: {
  to: string
  clientName: string
  invoiceNumber: string
  invoiceId: string
  total: number
  currency: string
  dueDate: string
  daysOverdue: number
  fromName: string
}) {
  const { to, clientName, invoiceNumber, invoiceId, total, currency, dueDate, daysOverdue, fromName } = params
  const viewUrl = `${process.env.NEXTAUTH_URL}/invoices/${invoiceId}`

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: Arial, sans-serif; background:#f8fafc; margin:0; padding:0;">
  <div style="max-width:600px; margin:40px auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.07);">
    <div style="background:linear-gradient(135deg,#dc2626,#ef4444); padding:40px 40px 30px;">
      <h1 style="color:#fff; margin:0; font-size:24px; font-weight:800;">Payment Reminder</h1>
      <p style="color:rgba(255,255,255,0.9); margin:8px 0 0; font-size:14px;">${daysOverdue} day(s) overdue</p>
    </div>
    <div style="padding:40px;">
      <p style="color:#374151;">Hello <strong>${clientName}</strong>,</p>
      <p style="color:#6b7280; line-height:1.7;">
        This is a friendly reminder that invoice <strong>${invoiceNumber}</strong> is overdue by <strong style="color:#dc2626;">${daysOverdue} day(s)</strong>.
      </p>
      <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:12px; padding:20px; margin:20px 0;">
        <p style="margin:0 0 8px; color:#991b1b; font-weight:600;">${invoiceNumber}</p>
        <p style="margin:0 0 8px; font-size:22px; font-weight:800; color:#dc2626;">${new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(total)}</p>
        <p style="margin:0; font-size:13px; color:#7f1d1d;">Due: ${new Date(dueDate).toLocaleDateString()}</p>
      </div>
      <div style="text-align:center; margin:24px 0;">
        <a href="${viewUrl}" style="background:#dc2626; color:#fff; text-decoration:none; padding:14px 32px; border-radius:8px; font-weight:600; display:inline-block;">
          Pay Now
        </a>
      </div>
      <p style="font-size:12px; color:#9ca3af; text-align:center;">Sent by ${fromName} via FreelanceFlow</p>
    </div>
  </div>
</body>
</html>
  `

  return transporter.sendMail({
    from: `"${fromName}" <${process.env.SMTP_USER}>`,
    to,
    subject: `⚠️ Payment Overdue: ${invoiceNumber} - ${daysOverdue} days past due`,
    html,
  })
}