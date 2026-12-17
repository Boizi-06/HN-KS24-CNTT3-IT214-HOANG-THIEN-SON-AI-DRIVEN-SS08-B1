import {useEffect, useState} from 'react';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[date.getDay()];
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

const DEFAULT_SEARCH = {
  date: '2026-12-14',
  startTime: '09:00',
  endTime: '10:00',
  capacity: '4',
};

export default function Rooms({onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchForm, setSearchForm] = useState(DEFAULT_SEARCH);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);

  const loadAllRooms = () => {
    setLoading(true);
    setError('');
    setSearchError('');
    setActiveFilter(null);
    return fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        setRooms(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (name) => (event) => {
    setSearchForm((prev) => ({...prev, [name]: event.target.value}));
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    setSearchError('');
    if (!searchForm.date || !searchForm.startTime || !searchForm.endTime || !searchForm.capacity) {
      setSearchError('Vui lòng nhập đầy đủ ngày, giờ bắt đầu, giờ kết thúc và số người');
      return;
    }
    if (Number(searchForm.capacity) < 1 || !Number.isInteger(Number(searchForm.capacity))) {
      setSearchError('Số người phải là số nguyên lớn hơn hoặc bằng 1');
      return;
    }
    if (searchForm.endTime <= searchForm.startTime) {
      setSearchError('Giờ kết thúc phải sau giờ bắt đầu');
      return;
    }

    setSearching(true);
    setError('');
    try {
      const params = new URLSearchParams({
        date: searchForm.date,
        startTime: searchForm.startTime,
        endTime: searchForm.endTime,
        capacity: String(searchForm.capacity),
      });
      const response = await fetch(`/api/rooms/available?${params.toString()}`);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setSearchError(data.error || 'Không tìm được phòng trống');
        return;
      }
      setRooms(data);
      setActiveFilter({...searchForm});
    } catch {
      setSearchError('Không kết nối được tới máy chủ');
    } finally {
      setSearching(false);
    }
  };

  return (
    <section aria-label="Danh sách phòng họp">
      <form className="search-form" onSubmit={handleSearch}>
        <div className="search-grid">
          <label>
            Ngày
            <input type="date" value={searchForm.date} onChange={updateField('date')} />
          </label>
          <label>
            Từ
            <input type="time" value={searchForm.startTime} onChange={updateField('startTime')} />
          </label>
          <label>
            Đến
            <input type="time" value={searchForm.endTime} onChange={updateField('endTime')} />
          </label>
          <label>
            Số người
            <input
              type="number"
              min="1"
              step="1"
              value={searchForm.capacity}
              onChange={updateField('capacity')}
            />
          </label>
        </div>
        {searchError && <p className="error-text search-error">{searchError}</p>}
        <div className="search-actions">
          <button type="submit" className="btn-primary" disabled={searching}>
            {searching ? 'Đang tìm...' : 'Tìm phòng trống'}
          </button>
          {activeFilter && (
            <button type="button" className="btn-secondary" onClick={loadAllRooms}>
              Xem tất cả phòng
            </button>
          )}
        </div>
      </form>

      {activeFilter ? (
        <p className="rooms-subtitle">
          Kết quả tìm phòng trống cho {formatDate(activeFilter.date)} · {activeFilter.startTime}–
          {activeFilter.endTime} ({activeFilter.capacity} người)
        </p>
      ) : (
        <p className="rooms-subtitle">Chọn phòng họp phù hợp và đặt lịch nhanh chóng</p>
      )}

      {loading ? (
        <p className="status-text">Đang tải danh sách phòng...</p>
      ) : error ? (
        <p className="error-text">{error}</p>
      ) : rooms.length === 0 ? (
        <div className="empty-state">
          <p>{activeFilter ? 'Không còn phòng phù hợp' : 'Chưa có phòng họp nào.'}</p>
        </div>
      ) : (
        <div className="room-grid">
          {rooms.map((room) => (
            <article key={room.id} className="room-card">
              <div className="room-card-info">
                <h2 className="room-name">{room.name}</h2>
                <p className="room-capacity">Sức chứa: {room.capacity} người</p>
              </div>
              <button
                type="button"
                className="btn-primary room-book-btn"
                onClick={() =>
                  onBookRoom({
                    roomId: room.id,
                    ...(activeFilter
                      ? {
                          date: activeFilter.date,
                          startTime: activeFilter.startTime,
                          endTime: activeFilter.endTime,
                        }
                      : {}),
                  })
                }
              >
                Đặt phòng này
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
