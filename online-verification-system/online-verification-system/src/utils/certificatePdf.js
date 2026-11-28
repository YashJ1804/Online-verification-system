import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'

const formatCertDate = (value) => {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export async function downloadCertificatePdf(certificate) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const verifyUrl = `${window.location.origin}/verify/${encodeURIComponent(
    certificate.certificateNumber || ''
  )}`

  let qrDataUrl = ''
  try {
    qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#123B64', light: '#FFFFFF' },
    })
  } catch {
    qrDataUrl = ''
  }

  doc.setDrawColor(18, 59, 100)
  doc.setLineWidth(1.5)
  doc.rect(12, 12, 186, 273)
  doc.setLineWidth(0.4)
  doc.rect(16, 16, 178, 265)

  doc.setFillColor(18, 59, 100)
  doc.rect(16, 16, 178, 36, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('ONLINE VERIFICATION SYSTEM (OVS)', 105, 31, { align: 'center' })
  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.text('CERTIFICATE OF INSTRUMENT VERIFICATION', 105, 41, { align: 'center' })

  doc.setTextColor(23, 43, 67)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text(`Certificate No: ${certificate.certificateNumber || '—'}`, 105, 66, {
    align: 'center',
  })

  const rows = [
    ['Application Reference', certificate.referenceNumber || '—'],
    ['Applicant Name', certificate.applicantName || '—'],
    ['Applicant Email', certificate.applicantEmail || '—'],
    ['Instrument Name', certificate.instrumentName || '—'],
    ['Verification Type', certificate.instrumentType || '—'],
    ['Serial Number', certificate.serialNumber || '—'],
    ['Issue Date', formatCertDate(certificate.issueDate)],
    ['Valid Until', formatCertDate(certificate.validUntil)],
    ['Certificate Status', certificate.status || 'Active'],
  ]

  let y = 84
  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.setTextColor(100, 116, 139)
    doc.text(label, 28, y)

    doc.setFont('helvetica', 'normal')
    doc.setTextColor(15, 23, 42)
    doc.text(String(value), 85, y)

    doc.setDrawColor(226, 232, 240)
    doc.line(28, y + 4, 182, y + 4)
    y += 14
  })

  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', 87, 212, 36, 36)
    doc.setFontSize(8.5)
    doc.setTextColor(71, 85, 105)
    doc.text('Scan QR to verify authenticity online', 105, 253, { align: 'center' })
  }

  doc.setFontSize(9)
  doc.setTextColor(100, 116, 139)
  doc.text(
    'This digital certificate is issued by the OVS verification portal upon application approval.',
    105,
    264,
    { align: 'center' }
  )
  doc.text(verifyUrl, 105, 270, { align: 'center' })

  doc.save(`${certificate.certificateNumber || 'ovs-certificate'}.pdf`)
}
