import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { getCurrentUser } from '../utils/session';
import './TableBookingPage.css';

const defaultCafeImage =
  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=900&auto=format&fit=crop';

const resolveImage = (imageUrl) => {
  if (!imageUrl) return defaultCafeImage;
  if (imageUrl.startsWith('data:') || imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  if (imageUrl.startsWith('/')) {
    return `http://localhost:8080${imageUrl}`;
  }
  return defaultCafeImage;
};

const TableBookingPage = () => {
  const { cafeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useMemo(() => {
    return getCurrentUser();
  }, []);

  const initialCafe = useMemo(() => {
    if (location.state?.cafe) return location.state.cafe;
    const raw = localStorage.getItem('selectedCafe');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      return String(parsed?.id) === String(cafeId) ? parsed : parsed;
    } catch {
      return null;
    }
  }, [location.state, cafeId]);

  const [cafe, setCafe] = useState(initialCafe);
  const [tables, setTables] = useState([]);
  const [guestName, setGuestName] = useState(user?.firstName ? `${user.firstName} ${user?.lastName || ''}`.trim() : '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestCount, setGuestCount] = useState(2);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [occasion, setOccasion] = useState('');
  const [seating, setSeating] = useState('');
  const [notes, setNotes] = useState('');
  const [agree, setAgree] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadingTables, setLoadingTables] = useState(true);

  useEffect(() => {
    axios
      .get(`http://localhost:8080/api/cafe/${cafeId}`)
      .then((res) => {
        setCafe(res.data);
        localStorage.setItem('selectedCafe', JSON.stringify(res.data));
      })
      .catch((err) => console.error('Failed to fetch cafe details', err));
  }, [cafeId]);

  useEffect(() => {
    setLoadingTables(true);
    axios
      .get(`http://localhost:8080/api/tables/cafe/${cafeId}`)
      .then((res) => setTables(Array.isArray(res.data) ? res.data : []))
      .catch((err) => {
        console.error('Failed to fetch tables', err);
        setTables([]);
      })
      .finally(() => setLoadingTables(false));
  }, [cafeId]);

  const availableTables = useMemo(() => {
    return tables.filter((table) => Number(table.seats || 0) >= Number(guestCount || 0));
  }, [tables, guestCount]);

  const validate = () => {
    const next = {};
    if (!guestName.trim()) next.name = 'Please enter your name';
    if (!guestPhone.trim()) next.phone = 'Please enter your phone';
    if (guestPhone && guestPhone.replace(/\D/g, '').length < 10) next.phone = 'Enter a valid phone number';
    if (!guestEmail.trim()) next.email = 'Please enter your email';
    if (guestEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guestEmail)) next.email = 'Enter a valid email';
    if (!guestCount || Number(guestCount) < 1) next.guests = 'Enter guest count';
    if (!date) next.date = 'Choose a date';
    if (!time) next.time = 'Choose a time';
    if (date && time) {
      const dt = new Date(`${date}T${time}`);
      if (dt < new Date()) next.datetime = 'Choose a future date and time';
    }
    if (!selectedTable) next.table = 'Select a table';
    if (selectedTable && Number(selectedTable.seats || 0) < Number(guestCount || 0)) {
      next.table = 'Selected table cannot fit guests';
    }
    if (!agree) next.agree = 'You must accept the terms';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await axios.post('http://localhost:8080/api/bookings', {
        customerId: user?.id || null,
        name: guestName,
        phone: guestPhone,
        email: guestEmail,
        bookingDate: date,
        bookingTime: time,
        people: Number(guestCount),
        cafeId: Number(cafeId),
        cafeName: cafe?.cafeName || '',
        tableId: selectedTable?.id || null,
        tableNumber: selectedTable?.tableNumber || String(selectedTable?.id || ''),
        occasion,
        seatingPreference: seating,
        notes,
      });

      alert(
        `Booking request sent for Table ${selectedTable?.tableNumber || selectedTable?.id} at ${cafe?.cafeName || 'the cafe'}. The cafe owner can now approve it.`
      );
      navigate(`/dashboard/customer?cafeId=${cafeId}`);
    } catch (error) {
      console.error('Failed to create booking', error);
      alert('Could not place the booking request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="booking-page">
      <Header />
      <main className="booking-container">
        <div className="booking-hero">
          <div className="hero-left">
            <h2 className="booking-title">Table Booking</h2>
            {cafe && (
              <div className="cafe-meta">
                <img src={resolveImage(cafe.imageUrl)} alt={cafe.cafeName} className="cafe-thumb" />
                <div className="cafe-meta-text">
                  <div className="cafe-name">{cafe.cafeName}</div>
                  <div className="cafe-location">
                    {[cafe.address, cafe.city, cafe.state].filter(Boolean).join(', ') || 'Cafe location'}
                  </div>
                  <div className="cafe-rating">
                    Working hours: {cafe.openingTime || '--'} to {cafe.closingTime || '--'}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="hero-right">
            <div className="steps">
              <div className="step active">1 Details</div>
              <div className="step">2 Table</div>
              <div className="step">3 Confirm</div>
            </div>
          </div>
        </div>

        <form className="booking-form-card" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="left-col">
              <div className="form-card">
                <h3 className="card-title">Your Details</h3>
                <div className="form-row">
                  <label>Name</label>
                  <input type="text" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
                  {errors.name && <div className="error">{errors.name}</div>}
                </div>
                <div className="form-row">
                  <label>Phone</label>
                  <input type="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
                  {errors.phone && <div className="error">{errors.phone}</div>}
                </div>
                <div className="form-row">
                  <label>Email</label>
                  <input type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
                  {errors.email && <div className="error">{errors.email}</div>}
                </div>
                <div className="form-row two">
                  <div>
                    <label>Guests</label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                    />
                    {errors.guests && <div className="error">{errors.guests}</div>}
                  </div>
                  <div>
                    <label>Date</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    {errors.date && <div className="error">{errors.date}</div>}
                  </div>
                  <div>
                    <label>Time</label>
                    <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                    {errors.time && <div className="error">{errors.time}</div>}
                  </div>
                </div>
                {errors.datetime && <div className="error">{errors.datetime}</div>}
                <div className="form-row two">
                  <div>
                    <label>Occasion</label>
                    <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                      <option value="">Select</option>
                      <option value="casual">Casual</option>
                      <option value="birthday">Birthday</option>
                      <option value="anniversary">Anniversary</option>
                      <option value="business">Business</option>
                    </select>
                  </div>
                  <div>
                    <label>Seating Preference</label>
                    <select value={seating} onChange={(e) => setSeating(e.target.value)}>
                      <option value="">No preference</option>
                      <option value="indoor">Indoor</option>
                      <option value="outdoor">Outdoor</option>
                      <option value="window">Near window</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <label>Special Requests</label>
                  <textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <div className="form-row checkbox-row">
                  <label className="checkbox">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                    <span>I agree to the booking policies</span>
                  </label>
                  {errors.agree && <div className="error">{errors.agree}</div>}
                </div>
              </div>

              <div className="form-card">
                <h3 className="card-title">Choose a Table</h3>
                <div className="table-grid">
                  {loadingTables && <div className="muted">Loading tables...</div>}
                  {!loadingTables && availableTables.length > 0 && (
                    availableTables.map((table) => (
                      <button
                        key={table.id}
                        type="button"
                        className={`table-pill ${selectedTable?.id === table.id ? 'selected' : ''}`}
                        onClick={() => setSelectedTable(table)}
                      >
                        Table {table.tableNumber || table.id} · {table.seats} seats
                      </button>
                    ))
                  )}
                  {!loadingTables && availableTables.length === 0 && (
                    <div className="muted">No tables available right now.</div>
                  )}
                  {errors.table && <div className="error">{errors.table}</div>}
                </div>
              </div>
            </div>

            <div className="form-card summary-card">
              <h3 className="card-title">Booking Summary</h3>
              <div className="summary-list">
                <div className="summary-row">
                  <span>Cafe</span>
                  <strong>{cafe?.cafeName || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Date</span>
                  <strong>{date || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Time</span>
                  <strong>{time || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Guests</span>
                  <strong>{guestCount || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Table</span>
                  <strong>{selectedTable ? `#${selectedTable.tableNumber || selectedTable.id} · ${selectedTable.seats} seats` : '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Name</span>
                  <strong>{guestName || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Phone</span>
                  <strong>{guestPhone || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Email</span>
                  <strong>{guestEmail || '-'}</strong>
                </div>
                <div className="summary-row">
                  <span>Occasion</span>
                  <strong>{occasion || '-'}</strong>
                </div>
                <div className="summary-notes">
                  <span>Requests</span>
                  <p>{notes || '-'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              Back
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default TableBookingPage;
