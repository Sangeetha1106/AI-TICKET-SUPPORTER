import { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookingContext } from '../../context/BookingContext';
import { FaCheckCircle, FaDownload } from 'react-icons/fa';
import jsPDF from 'jspdf';

export default function TicketConfirmation() {
  const { bookingState, resetBooking } = useContext(BookingContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (bookingState.paymentStatus !== 'success') navigate('/');
  }, [bookingState, navigate]);

  const handleDownload = () => {
    const doc = new jsPDF();
    
    // Add styling and text to PDF
    doc.setFontSize(22);
    doc.setTextColor(0, 51, 102);
    doc.text('AI Ticket Supporter', 105, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(0, 153, 51);
    doc.text('Booking Confirmed', 105, 30, { align: 'center' });

    doc.setDrawColor(200);
    doc.line(20, 35, 190, 35);

    // Dynamic Transport Name
    let transportName = 'Transport: Not Available';
    if (bookingState.ticketType === 'train') {
      transportName = `Train Name: ${bookingState.selectedTicket?.trainName || 'Not Available'}`;
    } else if (bookingState.ticketType === 'bus') {
      transportName = `Bus Name: ${bookingState.selectedTicket?.operatorName || bookingState.selectedTicket?.busName || 'Not Available'}`;
    } else if (bookingState.ticketType === 'flight') {
      transportName = `Flight Name: ${bookingState.selectedTicket?.airlineName || 'Not Available'}`;
    }

    doc.setFontSize(14);
    doc.setTextColor(0, 51, 102);
    doc.text(transportName, 20, 45);

    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50);

    const passengerName = bookingState.passengers?.[0]?.fullName || 'Guest';
    const source = bookingState.searchCriteria?.from || 'Unknown';
    const dest = bookingState.searchCriteria?.to || 'Unknown';
    const date = bookingState.searchCriteria?.date || 'N/A';
    const seat = bookingState.selectedSeats?.[0] || 'Unassigned';
    
    doc.text(`Booking ID: ${bookingState.bookingId || 'ATS123456'}`, 20, 60);
    doc.text(`Ticket ID: ${bookingState.ticketId || 'TKT987654'}`, 120, 60);
    
    doc.text(`Passenger Name: ${passengerName}`, 20, 80);
    doc.text(`Seat Number: ${seat}`, 120, 80);

    doc.text(`From: ${source}`, 20, 100);
    doc.text(`To: ${dest}`, 120, 100);
    
    doc.text(`Travel Date: ${date}`, 20, 120);
    doc.text(`Amount Paid: Rs. ${bookingState.amount || 0}`, 120, 120);

    doc.setDrawColor(200);
    doc.line(20, 135, 190, 135);
    
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text('Thank you for booking with AI Ticket Supporter. Have a safe journey!', 105, 145, { align: 'center' });

    doc.save(`Ticket_${bookingState.bookingId || 'ATS123456'}.pdf`);
  };

  if (bookingState.paymentStatus !== 'success') return null;

  // Calculate for UI
  let transportName = 'Transport: Not Available';
  if (bookingState.ticketType === 'train') {
    transportName = `Train Name: ${bookingState.selectedTicket?.trainName || 'Not Available'}`;
  } else if (bookingState.ticketType === 'bus') {
    transportName = `Bus Name: ${bookingState.selectedTicket?.operatorName || bookingState.selectedTicket?.busName || 'Not Available'}`;
  } else if (bookingState.ticketType === 'flight') {
    transportName = `Flight Name: ${bookingState.selectedTicket?.airlineName || 'Not Available'}`;
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 p-4 md:p-8 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center animate-fadeIn">
         <FaCheckCircle className="text-6xl text-green-500 mx-auto mb-6" />
         <h1 className="text-3xl font-bold text-gray-800 mb-2">Booking Successful! ✅</h1>
         <p className="text-gray-500 mb-8">Your ticket has been generated and is ready to download.</p>

         <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-left mb-8 space-y-4 shadow-inner">
            <div className="border-b border-blue-200 pb-4 text-center">
               <h2 className="text-xl font-bold text-blue-800">{transportName}</h2>
            </div>
            <div className="flex justify-between border-b border-blue-200 pb-4">
               <div><p className="text-xs text-gray-500 uppercase">Booking ID</p><p className="font-bold text-lg">{bookingState.bookingId || 'ATS123456'}</p></div>
               <div className="text-right"><p className="text-xs text-gray-500 uppercase">Ticket ID</p><p className="font-bold text-blue-600 text-lg">{bookingState.ticketId || 'TKT987654'}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-4 pb-2 border-b border-blue-200 pb-4">
               <div><p className="text-xs text-gray-500 uppercase">Source</p><p className="font-bold">{bookingState.searchCriteria?.from || 'N/A'}</p></div>
               <div className="text-right"><p className="text-xs text-gray-500 uppercase">Destination</p><p className="font-bold">{bookingState.searchCriteria?.to || 'N/A'}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-4 pb-2">
               <div><p className="text-xs text-gray-500 uppercase">Travel Date</p><p className="font-bold">{bookingState.searchCriteria?.date || 'N/A'}</p></div>
               <div className="text-right"><p className="text-xs text-gray-500 uppercase">Amount Paid</p><p className="font-bold text-green-600">₹{bookingState.amount || 0}</p></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div><p className="text-xs text-gray-500 uppercase">Passenger Name</p><p className="font-bold">{bookingState.passengers?.[0]?.fullName || 'Guest'}</p></div>
               <div className="text-right"><p className="text-xs text-gray-500 uppercase">Seat Number</p><p className="font-bold">{bookingState.selectedSeats?.[0] || 'Unassigned'}</p></div>
            </div>
         </div>

         <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={handleDownload} className="px-6 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors flex justify-center items-center gap-2 shadow-md"><FaDownload /> Download Ticket</button>
            <Link to="/my-bookings" onClick={resetBooking} className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-md">Go to My Bookings</Link>
         </div>
      </div>
    </div>
  );
}
