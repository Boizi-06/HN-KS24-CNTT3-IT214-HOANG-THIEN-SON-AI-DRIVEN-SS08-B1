import {useEffect, useState} from 'react';

const empty = {
  roomId: '1',
  owner: 'Nam',
  title: '',
  date: '2026-12-16',
  startTime: '09:00',
  endTime: '10:00',
};

function buildInitialForm(initialBooking) {
  if (!initialBooking) return {...empty};
  return {
    ...empty,
    roomId: initialBooking.roomId ? String(initialBooking.roomId) : empty.roomId,
    date: initialBooking.date || empty.date,
    startTime: initialBooking.startTime || empty.startTime,
    endTime: initialBooking.endTime || empty.endTime,
  };
}

export default function BookingForm({initialBooking}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => buildInitialForm(initialBooking));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    setForm(buildInitialForm(initialBooking));
    setMessage('');
    setIsError(false);
  }, [initialBooking]);

  useEffect(() => {
    fetch('/api/rooms')
      .then((response) => response.json())
      .then(setRooms)
      .catch(() => {});
  }, []);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm({...form, [name]: event.target.value}),
  });

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsError(false);
    if (!form.title.trim()) {
      setIsError(true);
      setMessage('Vui lòng nhập nội dung cuộc họp');
      return;
    }
    if (form.endTime <= form.startTime) {
      setIsError(true);
      setMessage('Giờ kết thúc phải sau giờ bắt đầu');
      return;
    }
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({...form, roomId: Number(form.roomId), title: form.title.trim()}),
    });
    const result = await response.json().catch(() => ({}));
    if (response.ok) {
      setIsError(false);
      setMessage('Đã đặt phòng');
      setForm((prev) => ({...prev, title: ''}));
    } else {
      setIsError(true);
      setMessage(result.error || 'Không thể đặt phòng');
    }
  };

  return (
    <form onSubmit={submit}>
      <label>
        Phòng
        <select {...field('roomId')}>
          {rooms.map((room) => (
            <option key={room.id} value={String(room.id)}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nội dung
        <input {...field('title')} placeholder="Ví dụ: Họp dự án" />
      </label>
      <label>
        Ngày
        <input type="date" {...field('date')} />
      </label>
      <label>
        Từ
        <input type="time" {...field('startTime')} />
      </label>
      <label>
        Đến
        <input type="time" {...field('endTime')} />
      </label>
      <button type="submit">Đặt phòng</button>
      {message && <p className={isError ? 'error-text' : 'status-text'}>{message}</p>}
    </form>
  );
}
