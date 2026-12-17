import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import MyBookings from './MyBookings.jsx';
import Rooms from './Rooms.jsx';
import './styles.css';

const TITLES = {
  rooms: 'Phòng họp',
  book: 'Đặt phòng họp',
  my: 'Lịch của tôi',
};

function App() {
  const [screen, setScreen] = useState('rooms');
  const [bookingDraft, setBookingDraft] = useState(null);

  const handleBookRoom = (draft) => {
    setBookingDraft(draft ?? null);
    setScreen('book');
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <h1>{TITLES[screen]}</h1>
        <nav className="app-nav" aria-label="Điều hướng chính">
          <button
            type="button"
            className={screen === 'rooms' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setScreen('rooms')}
          >
            Phòng họp
          </button>
          <button
            type="button"
            className={screen === 'book' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => {
              setBookingDraft(null);
              setScreen('book');
            }}
          >
            Đặt phòng
          </button>
          <button
            type="button"
            className={screen === 'my' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setScreen('my')}
          >
            Lịch của tôi
          </button>
        </nav>
      </header>
      {screen === 'rooms' && <Rooms onBookRoom={handleBookRoom} />}
      {screen === 'book' && <BookingForm initialBooking={bookingDraft} />}
      {screen === 'my' && <MyBookings onBookRoom={() => handleBookRoom(null)} />}
      <footer className="demo-notice">
        Bản thử nghiệm v0.1 chạy trên gói miễn phí với SQLite cục bộ: dữ liệu đặt phòng mới có thể
        quay về dữ liệu mẫu khi máy chủ ngủ (sau 15 phút không truy cập), khởi động lại hoặc deploy
        bản mới.
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
