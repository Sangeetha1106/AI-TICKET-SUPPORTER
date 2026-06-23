const transporter = require('../../config/mail');
const path = require('path');

class EmailService {
  async sendBookingConfirmation(userEmail, booking, ticketUrl) {
    const mailOptions = {
      from: '"AI Ticket Supporter" <no-reply@aitickets.com>',
      to: userEmail,
      subject: 'Booking Confirmed - AI Ticket Supporter',
      html: `
        <h1>Your Booking is Confirmed!</h1>
        <p>Dear Customer,</p>
        <p>Your ${booking.transportType} booking from ${booking.transportDetails.source} to ${booking.transportDetails.destination} is confirmed.</p>
        <p><strong>PNR:</strong> ${booking.pnr}</p>
        <p>You can view your ticket details in the attachment or on your dashboard.</p>
        <br>
        <p>Thank you for using AI Ticket Supporter!</p>
      `,
      attachments: ticketUrl ? [
        {
          filename: 'Ticket.pdf',
          path: path.join(__dirname, '../../../', ticketUrl.replace(/^\//, ''))
        }
      ] : []
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent: ' + info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }
  async sendCancellationEmail(userEmail, booking, cancellationNumber) {
    const mailOptions = {
      from: '"AI Ticket Supporter" <no-reply@aitickets.com>',
      to: userEmail,
      subject: 'Booking Cancelled - AI Ticket Supporter',
      html: `
        <h1>Your Booking has been Cancelled</h1>
        <p>Dear Customer,</p>
        <p>Your ${booking.transportType} booking from ${booking.transportDetails.source} to ${booking.transportDetails.destination} (PNR: ${booking.pnr}) has been successfully cancelled.</p>
        <p><strong>Cancellation Number:</strong> ${cancellationNumber}</p>
        <p>Your refund has been initiated (Simulation Only).</p>
        <br>
        <p>Thank you for using AI Ticket Supporter!</p>
      `
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('Cancellation email sent: ' + info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending cancellation email:', error);
      throw error;
    }
  }
}

module.exports = new EmailService();
