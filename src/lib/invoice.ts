import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

import { formatDate } from '@/lib/date';
import { formatCurrency } from '@/lib/money';
import { Booking, Settings } from '@/types/booking';

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function invoiceHtml(booking: Booking, settings: Settings) {
  const services = booking.services.map((service) => `<li>${escapeHtml(service)}</li>`).join('');
  return `
    <html>
      <head>
        <style>
          body { font-family: Helvetica, Arial, sans-serif; color: #1f2933; padding: 32px; }
          h1 { color: #173B4F; margin-bottom: 4px; }
          .muted { color: #667085; }
          .box { border: 1px solid #d8dee4; border-radius: 8px; padding: 18px; margin-top: 22px; }
          .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eef1f4; }
          .row:last-child { border-bottom: 0; }
          .total { font-size: 20px; font-weight: 700; color: #173B4F; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(settings.businessName)}</h1>
        <div class="muted">${escapeHtml(settings.businessPhone)}</div>
        <div class="box">
          <div class="row"><strong>Invoice</strong><span>${escapeHtml(settings.invoicePrefix)}-${booking.id.slice(-6).toUpperCase()}</span></div>
          <div class="row"><strong>Client</strong><span>${escapeHtml(booking.clientName)}</span></div>
          <div class="row"><strong>Event Date</strong><span>${formatDate(booking.eventDate)}</span></div>
          <div class="row"><strong>Venue</strong><span>${escapeHtml(booking.venue)}</span></div>
        </div>
        <div class="box">
          <strong>Services</strong>
          <ul>${services}</ul>
        </div>
        <div class="box">
          <div class="row total"><span>Total Amount</span><span>${formatCurrency(booking.totalAmount)}</span></div>
          <div class="row"><span>Advance Paid</span><span>${formatCurrency(booking.advancePaid)}</span></div>
          <div class="row"><span>Remaining Balance</span><span>${formatCurrency(booking.remainingBalance)}</span></div>
        </div>
      </body>
    </html>
  `;
}

export async function createInvoicePdf(booking: Booking, settings: Settings) {
  const result = await Print.printToFileAsync({
    html: invoiceHtml(booking, settings),
    base64: false,
  });
  return result.uri;
}

export async function previewInvoice(booking: Booking, settings: Settings) {
  const uri = await createInvoicePdf(booking, settings);
  await Print.printAsync({ uri });
  return uri;
}

export async function shareInvoice(booking: Booking, settings: Settings) {
  const uri = await createInvoicePdf(booking, settings);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share invoice',
      UTI: 'com.adobe.pdf',
    });
  }
  return uri;
}

export async function saveInvoice(booking: Booking, settings: Settings) {
  const uri = await createInvoicePdf(booking, settings);
  const directory = `${FileSystem.documentDirectory ?? ''}invoices/`;
  await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const target = `${directory}${settings.invoicePrefix}-${booking.id.slice(-6).toUpperCase()}.pdf`;
  await FileSystem.copyAsync({ from: uri, to: target });
  return target;
}
