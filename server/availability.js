const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}$/;

export function validateAvailabilityQuery(params) {
  const date = String(params.get('date') || '').trim();
  const startTime = String(params.get('startTime') || '').trim();
  const endTime = String(params.get('endTime') || '').trim();
  const rawCapacity = String(params.get('capacity') || '').trim();
  const capacity = Number(rawCapacity);

  if (!DATE_PATTERN.test(date) || !TIME_PATTERN.test(startTime) || !TIME_PATTERN.test(endTime)) {
    return {error: 'Vui lòng nhập đầy đủ ngày, giờ bắt đầu và giờ kết thúc hợp lệ'};
  }
  if (!Number.isInteger(capacity) || capacity < 1) {
    return {error: 'Số người phải là số nguyên lớn hơn hoặc bằng 1'};
  }
  if (endTime <= startTime) {
    return {error: 'Giờ kết thúc phải sau giờ bắt đầu'};
  }
  return {date, startTime, endTime, capacity};
}

export function findAvailableRooms(db, {date, startTime, endTime, capacity}) {
  return db
    .prepare(`
      SELECT r.id, r.name, r.capacity
      FROM rooms r
      WHERE r.capacity >= ?
        AND NOT EXISTS (
          SELECT 1
          FROM bookings b
          WHERE b.room_id = r.id
            AND b.date = ?
            AND b.cancelled_at IS NULL
            AND b.start_time < ?
            AND b.end_time > ?
        )
      ORDER BY r.id ASC
    `)
    .all(capacity, date, endTime, startTime);
}
