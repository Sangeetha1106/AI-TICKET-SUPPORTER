import { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookingContext } from '../../context/BookingContext';
import { FaQrcode, FaCheckCircle } from 'react-icons/fa';
import { QRCodeSVG } from 'qrcode.react';

export default function Payment() {
  const { bookingState, updateBooking } = useContext(BookingContext);
  const navigate = useNavigate();
  const [method, setMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    if (!bookingState.pricingDetails) navigate(-1);
  }, [bookingState, navigate]);

  const handlePay = (e) => {
    e.preventDefault();
    if (method === 'upi' && !upiId.trim()) {
       alert("Please enter a valid UPI ID");
       return;
    }

    setIsProcessing(true);
    setTimeout(() => {
       setIsProcessing(false);
       setShowSuccess(true);
       
       const bookingId = `ATS${Math.floor(100000 + Math.random() * 900000)}`;
       const ticketId = `TKT${Math.floor(100000 + Math.random() * 900000)}`;
       const pnr = Math.random().toString(36).substring(2, 10).toUpperCase();
       let transportName = 'Transport: Not Available';
       if (bookingState.ticketType === 'train') {
         transportName = `Train Name: ${bookingState.selectedTicket?.trainName || 'Not Available'}`;
       } else if (bookingState.ticketType === 'bus') {
         transportName = `Bus Name: ${bookingState.selectedTicket?.operatorName || bookingState.selectedTicket?.busName || 'Not Available'}`;
       } else if (bookingState.ticketType === 'flight') {
         transportName = `Flight Name: ${bookingState.selectedTicket?.airlineName || 'Not Available'}`;
       }
       
       const bookingData = {
          id: bookingId,
          ticketId,
          pnr,
          name: bookingState.passengers?.[0]?.fullName || 'Guest',
          date: bookingState.searchCriteria?.date || 'N/A',
          source: bookingState.searchCriteria?.from || 'Unknown',
          dest: bookingState.searchCriteria?.to || 'Unknown',
          status: 'Confirmed',
          type: 'Upcoming',
          seat: bookingState.selectedSeats?.[0] || 'Unassigned',
          amount: bookingState.pricingDetails?.totalAmount || 0,
          transportName: transportName,
       };

       // Store in local storage
       const existingBookings = JSON.parse(localStorage.getItem('my_bookings') || '[]');
       localStorage.setItem('my_bookings', JSON.stringify([bookingData, ...existingBookings]));

       updateBooking({ paymentStatus: 'success', pnr, bookingId, ticketId, amount: bookingData.amount });
       
       setTimeout(() => {
          navigate('/booking/confirmation');
       }, 1500);
    }, 2000);
  };

  if (!bookingState.pricingDetails) return null;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 p-4 md:p-8">
      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 flex flex-col items-center animate-bounce shadow-2xl">
            <FaCheckCircle className="text-6xl text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800">Payment Successful ✅</h2>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        <div className="mb-8 flex justify-between items-center px-4">
           <div className="text-gray-400 pb-2">1. Itinerary</div>
           <div className="text-gray-400 pb-2">2. Passengers</div>
           <div className="text-gray-400 pb-2">3. Seats</div>
           <div className="text-gray-400 pb-2">4. Review</div>
           <div className="text-blue-600 font-bold border-b-2 border-blue-600 pb-2">5. Pay</div>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
           <div className="flex justify-between items-center mb-8 bg-blue-50 p-4 rounded-xl">
             <h2 className="text-lg font-bold text-blue-800">Total Payable</h2>
             <h2 className="text-2xl font-extrabold text-blue-800">₹{bookingState.pricingDetails.totalAmount}</h2>
           </div>

           <div className="flex gap-4 mb-6">
              <button onClick={() => setMethod('card')} className={`flex-1 py-3 rounded-xl font-bold transition-colors ${method === 'card' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Credit/Debit Card</button>
              <button onClick={() => setMethod('upi')} className={`flex-1 py-3 rounded-xl font-bold transition-colors ${method === 'upi' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>UPI</button>
           </div>

           <form onSubmit={handlePay} className="space-y-6">
              {method === 'card' ? (
                <div className="space-y-4 animate-fadeIn">
                  <input required type="text" placeholder="Card Number" className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
                  <div className="grid grid-cols-2 gap-4">
                     <input required type="text" placeholder="MM/YY" className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
                     <input required type="password" placeholder="CVV" className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
                  </div>
                </div>
              ) : (
                <div className="space-y-6 animate-fadeIn text-center">
                  <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm inline-block mx-auto">
                    
                    <div className="flex justify-center mb-4 p-2 bg-white rounded-xl border border-gray-200">
                      <QRCodeSVG 
                        value="upi://pay?pa=m.sangeetha8760@okicici&pn=M.sangeetha%20M.sangeetha&cu=INR" 
                        size={180} 
                        level="H" 
                        includeMargin={true}
                      />
                    </div>
                    
                    <h3 className="font-bold text-gray-800 text-lg">M.sangeetha M.sangeetha</h3>
                    <p className="font-bold text-blue-700 text-sm mt-1">m.sangeetha8760@okicici</p>
                    <p className="text-sm text-gray-500 mt-4">Scan QR Code to Complete Payment</p>
                  </div>
                  <input required type="text" value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="Enter your UPI ID to confirm" className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
              )}

              <button type="submit" disabled={isProcessing} className="w-full py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-md text-lg mt-8 flex items-center justify-center gap-2">
                 {isProcessing ? <div className="animate-spin w-5 h-5 border-b-2 border-white rounded-full"></div> : 'Pay Securely'}
              </button>
           </form>
        </div>
      </div>
    </div>
  );
}
