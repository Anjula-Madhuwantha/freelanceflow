import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer'
import { format } from 'date-fns'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    paddingTop: 50,
    paddingBottom: 50,
    paddingHorizontal: 50,
    backgroundColor: '#ffffff',
    color: '#1f2937',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  logo: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#4f46e5',
  },
  companyInfo: {
    fontSize: 9,
    color: '#6b7280',
    textAlign: 'right',
    lineHeight: 1.6,
  },
  invoiceTitle: {
    fontSize: 28,
    fontFamily: 'Helvetica-Bold',
    color: '#4f46e5',
    marginBottom: 4,
  },
  invoiceNumber: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 30,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  infoBlock: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 10,
    color: '#111827',
    lineHeight: 1.5,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    alignSelf: 'flex-start',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    marginVertical: 20,
  },
  table: {
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 4,
    marginBottom: 2,
  },
  tableHeaderText: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  colDescription: { flex: 4 },
  colQty: { flex: 1, textAlign: 'center' },
  colPrice: { flex: 1.5, textAlign: 'right' },
  colAmount: { flex: 1.5, textAlign: 'right' },
  totalsSection: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  totalsBlock: {
    width: 200,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: 10,
    color: '#6b7280',
  },
  totalValue: {
    fontSize: 10,
    color: '#111827',
    fontFamily: 'Helvetica-Bold',
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#4f46e5',
    borderRadius: 6,
    marginTop: 8,
  },
  grandTotalLabel: {
    fontSize: 12,
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
  },
  grandTotalValue: {
    fontSize: 12,
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
  },
  notesSection: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f8fafc',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#4f46e5',
  },
  notesTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#4f46e5',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  notesText: {
    fontSize: 9,
    color: '#6b7280',
    lineHeight: 1.5,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 50,
    right: 50,
    textAlign: 'center',
    fontSize: 8,
    color: '#9ca3af',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 10,
  },
})

const formatCurrency = (amount: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)

const getStatusColor = (status: string) => {
  const colors: Record<string, { bg: string; text: string }> = {
    PAID: { bg: '#dcfce7', text: '#166534' },
    SENT: { bg: '#dbeafe', text: '#1e40af' },
    DRAFT: { bg: '#f3f4f6', text: '#6b7280' },
    OVERDUE: { bg: '#fee2e2', text: '#991b1b' },
    PARTIAL: { bg: '#fef9c3', text: '#854d0e' },
  }
  return colors[status] || { bg: '#f3f4f6', text: '#6b7280' }
}

interface Props {
  invoice: {
    invoiceNumber: string
    title: string
    status: string
    issueDate: string | Date
    dueDate: string | Date
    currency: string
    subtotal: number
    taxRate?: number | null
    taxAmount?: number | null
    discount?: number | null
    total: number
    notes?: string | null
    terms?: string | null
    client: {
      name: string
      email: string
      company?: string | null
      address?: string | null
      country?: string | null
    }
    items: {
      description: string
      quantity: number
      unitPrice: number
      amount: number
    }[]
    user?: {
      name?: string | null
      email?: string
      businessName?: string | null
      address?: string | null
      phone?: string | null
    }
  }
}

export default function InvoicePDFDocument({ invoice }: Props) {
  const statusColor = getStatusColor(invoice.status)

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>FreelanceFlow</Text>
            {invoice.user?.businessName && (
              <Text style={{ fontSize: 11, color: '#374151', marginTop: 4 }}>
                {invoice.user.businessName}
              </Text>
            )}
          </View>
          <View style={styles.companyInfo}>
            {invoice.user?.name && <Text>{invoice.user.name}</Text>}
            {invoice.user?.email && <Text>{invoice.user.email}</Text>}
            {invoice.user?.phone && <Text>{invoice.user.phone}</Text>}
            {invoice.user?.address && <Text>{invoice.user.address}</Text>}
          </View>
        </View>

        <View style={{ marginBottom: 24 }}>
          <Text style={styles.invoiceTitle}>INVOICE</Text>
          <Text style={styles.invoiceNumber}>{invoice.invoiceNumber}</Text>
          <View
            style={{
              ...styles.statusBadge,
              backgroundColor: statusColor.bg,
              color: statusColor.text,
            }}
          >
            <Text>{invoice.status}</Text>
          </View>
        </View>

        <View style={styles.infoGrid}>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Bill To</Text>
            <Text style={{ ...styles.infoValue, fontFamily: 'Helvetica-Bold' }}>
              {invoice.client.name}
            </Text>
            {invoice.client.company && (
              <Text style={styles.infoValue}>{invoice.client.company}</Text>
            )}
            <Text style={styles.infoValue}>{invoice.client.email}</Text>
            {invoice.client.address && (
              <Text style={styles.infoValue}>{invoice.client.address}</Text>
            )}
            {invoice.client.country && (
              <Text style={styles.infoValue}>{invoice.client.country}</Text>
            )}
          </View>

          <View style={{ ...styles.infoBlock, alignItems: 'flex-end' }}>
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.infoLabel}>Issue Date</Text>
              <Text style={styles.infoValue}>
                {format(new Date(invoice.issueDate), 'MMM dd, yyyy')}
              </Text>
            </View>
            <View style={{ marginBottom: 12 }}>
              <Text style={styles.infoLabel}>Due Date</Text>
              <Text style={{ ...styles.infoValue, color: '#ef4444' }}>
                {format(new Date(invoice.dueDate), 'MMM dd, yyyy')}
              </Text>
            </View>
            <View>
              <Text style={styles.infoLabel}>Amount Due</Text>
              <Text style={{ ...styles.infoValue, fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#4f46e5' }}>
                {formatCurrency(invoice.total, invoice.currency)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={{ ...styles.tableHeaderText, ...styles.colDescription }}>Description</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colQty }}>Qty</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colPrice }}>Unit Price</Text>
            <Text style={{ ...styles.tableHeaderText, ...styles.colAmount }}>Amount</Text>
          </View>

          {invoice.items.map((item, i) => (
            <View key={i} style={styles.tableRow}>
              <Text style={{ ...styles.colDescription, fontSize: 10, color: '#374151' }}>
                {item.description}
              </Text>
              <Text style={{ ...styles.colQty, fontSize: 10, color: '#374151', textAlign: 'center' }}>
                {item.quantity}
              </Text>
              <Text style={{ ...styles.colPrice, fontSize: 10, color: '#374151', textAlign: 'right' }}>
                {formatCurrency(item.unitPrice, invoice.currency)}
              </Text>
              <Text style={{ ...styles.colAmount, fontSize: 10, fontFamily: 'Helvetica-Bold', textAlign: 'right' }}>
                {formatCurrency(item.amount, invoice.currency)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.totalsSection}>
          <View style={styles.totalsBlock}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{formatCurrency(invoice.subtotal, invoice.currency)}</Text>
            </View>
            {invoice.taxAmount && invoice.taxAmount > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tax ({invoice.taxRate}%)</Text>
                <Text style={styles.totalValue}>{formatCurrency(invoice.taxAmount, invoice.currency)}</Text>
              </View>
            )}
            {invoice.discount && invoice.discount > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Discount</Text>
                <Text style={{ ...styles.totalValue, color: '#ef4444' }}>
                  -{formatCurrency(invoice.discount, invoice.currency)}
                </Text>
              </View>
            )}
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>TOTAL</Text>
              <Text style={styles.grandTotalValue}>
                {formatCurrency(invoice.total, invoice.currency)}
              </Text>
            </View>
          </View>
        </View>

        {invoice.notes && (
          <View style={styles.notesSection}>
            <Text style={styles.notesTitle}>Notes</Text>
            <Text style={styles.notesText}>{invoice.notes}</Text>
          </View>
        )}

        {invoice.terms && (
          <View style={{ ...styles.notesSection, marginTop: 10, borderLeftColor: '#94a3b8' }}>
            <Text style={{ ...styles.notesTitle, color: '#64748b' }}>Terms & Conditions</Text>
            <Text style={styles.notesText}>{invoice.terms}</Text>
          </View>
        )}

        <Text style={styles.footer}>
          Generated by FreelanceFlow · Thank you for your business!
        </Text>
      </Page>
    </Document>
  )
}