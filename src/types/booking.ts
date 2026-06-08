export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export type ReceiptImage = {
  id: string;
  uri: string;
  source: 'camera' | 'gallery';
  createdAt: string;
};

export type Booking = {
  id: string;
  clientName: string;
  phoneNumber: string;
  eventDate: string;
  eventTime: string;
  durationHours: number;
  venue: string;
  numberOfHorses: number;
  services: string[];
  totalAmount: number;
  advancePaid: number;
  remainingBalance: number;
  notes: string;
  status: BookingStatus;
  receiptImages: ReceiptImage[];
  notificationIds: string[];
  createdAt: string;
  updatedAt: string;
  syncState: 'local' | 'pendingSync' | 'synced';
  ownerId: string;
};

export type Settings = {
  businessName: string;
  businessPhone: string;
  invoicePrefix: string;
  notificationOneDay: boolean;
  notificationTwoHours: boolean;
};

export type BookingDraft = Omit<
  Booking,
  'id' | 'remainingBalance' | 'receiptImages' | 'notificationIds' | 'createdAt' | 'updatedAt' | 'syncState' | 'ownerId'
>;

export type BookingFilter =
  | 'All'
  | 'Today'
  | 'Upcoming'
  | 'Completed'
  | 'Cancelled'
  | 'Pending Payment';

export type BookingSort = 'Date' | 'Amount' | 'Client Name';
