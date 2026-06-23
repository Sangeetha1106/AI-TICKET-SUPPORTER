const { Payment, Booking, User } = require('../../models');
const ticketService = require('../Ticket/ticket.service');
const emailService = require('../Notification/email.service');
const { v4: uuidv4 } = require('uuid');

class PaymentService {
  async processDummyPayment(bookingId, userId) {
    // 1. Validate Booking
    const booking = await Booking.findOne({ where: { id: bookingId, userId } });
    if (!booking) throw new Error('Booking not found');
    if (booking.paymentStatus === 'Confirmed') throw new Error('Booking is already paid');

    const user = await User.findByPk(userId);

    // 2. Simulate Payment Success
    const mockTransactionId = `TXN${Math.floor(Math.random() * 90000000) + 10000000}`;
    
    const payment = await Payment.create({
      bookingId: booking.id,
      amount: booking.totalAmount,
      transactionId: mockTransactionId,
      paymentMethod: 'DummyWallet',
      paymentStatus: 'Paid'
    });

    // 3. Update Booking Status
    booking.paymentStatus = 'Paid';
    booking.bookingStatus = 'Confirmed';
    await booking.save();

    // 4. Generate Ticket (PDF & QR)
    const ticket = await ticketService.generateTicket(booking.id, userId);

    // 5. Send Email Notification
    await emailService.sendBookingConfirmation(user.email, booking, ticket.pdfUrl);

    return { booking, payment, ticket };
  }
}

module.exports = new PaymentService();
