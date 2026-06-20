import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './CustomerAccount.css';
import { userApi } from '../services/api';
import { formatINR } from '../utils/currency';
import { mapUserProfileToAccountProfile, syncCustomerProfileCache } from '../utils/customerProfile';
import { getCurrentUser } from '../utils/session';

const tabs = ['orders', 'tables', 'favourites', 'payments', 'addresses', 'settings'];
const STAFF_HELP_ALERTS_KEY = 'staff_help_alerts';

const normalizeHelpStatus = (status) => String(status || '').trim().toLowerCase();

const getHelpOptionsForStatus = (status) => {
  const normalized = normalizeHelpStatus(status);

  if (['pending', 'approved', 'new'].includes(normalized)) {
    return ['chef'];
  }

  if (['ready', 'prepared', 'completed'].includes(normalized)) {
    return ['waiter'];
  }

  return [];
};

const CustomerAccount = () => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const user = useMemo(() => {
    return getCurrentUser();
  }, []);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [editPhone, setEditPhone] = useState(false);
  const [editEmail, setEditEmail] = useState(false);
  const [profile, setProfile] = useState(() => mapUserProfileToAccountProfile(user || {}));
  useEffect(() => {
    if (!user?.id) return;

    const loadProfile = async () => {
      try {
        const { data } = await userApi.getProfile(user.id);
        const nextProfile = mapUserProfileToAccountProfile(data);
        setProfile(nextProfile);
        setPhone(data.phone || '');
        setEmail(data.email || '');
        syncCustomerProfileCache(data);
      } catch (error) {
        console.error('Failed to load customer profile', error);
      }
    };

    loadProfile();
  }, [user?.id]);
  const savePhone = () => {
    localStorage.setItem('customerPhone', phone);
    setProfile(prev => ({ ...prev, phone }));
    localStorage.setItem('customerProfile', JSON.stringify({ ...profile, phone }));
    setEditPhone(false);
  };
  const saveEmail = () => {
    localStorage.setItem('customerEmail', email);
    setProfile(prev => ({ ...prev, email }));
    localStorage.setItem('customerProfile', JSON.stringify({ ...profile, email }));
    setEditEmail(false);
  };
  const saveProfile = () => {
    const next = { ...profile, phone, email };
    setProfile(next);
    localStorage.setItem('customerProfile', JSON.stringify(next));
    if (phone) localStorage.setItem('customerPhone', phone);
    if (email) localStorage.setItem('customerEmail', email);
    setDrawerOpen(false);
  };
  const useSampleData = () => {
    const sample = {
      fullName: 'Priya Sharma',
      gender: 'Female',
      dob: '1998-09-21',
      phone: '9991112222',
      email: 'priya.sharma@example.com',
      address1: '12 MG Road',
      address2: 'Apt 5B',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      country: 'India',
      veg: true,
      newsletter: false,
    };
    setProfile(sample);
    setPhone(sample.phone);
    setEmail(sample.email);
  };
  const active = useMemo(() => {
    const t = (params.get('tab') || 'orders').toLowerCase();
    return tabs.includes(t) ? t : 'orders';
  }, [params]);
  const [paymentMethod, setPaymentMethod] = useState(() => {
    return localStorage.getItem('customerPaymentMethod') || '';
  });
  const [paymentDetails, setPaymentDetails] = useState(() => {
    try {
      const raw = localStorage.getItem('customerPaymentDetails');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const savePayment = () => {
    localStorage.setItem('customerPaymentMethod', paymentMethod);
    localStorage.setItem('customerPaymentDetails', JSON.stringify(paymentDetails || {}));
    alert('Payment preference saved');
  };
  // Address management
  const [savedAddresses, setSavedAddresses] = useState(() => {
    try {
      const raw = localStorage.getItem('savedAddresses');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [defaultAddress, setDefaultAddress] = useState(() => {
    return localStorage.getItem('currentAddress') || '';
  });
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrFull, setAddrFull] = useState('');
  const [editIndex, setEditIndex] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [customerBookings, setCustomerBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [favoriteItems, setFavoriteItems] = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [cafeImageMap, setCafeImageMap] = useState({});
  const [menuItemsByCafe, setMenuItemsByCafe] = useState({});
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [helpModalStep, setHelpModalStep] = useState('role');
  const [selectedHelpOrder, setSelectedHelpOrder] = useState(null);
  const [helpTargetRole, setHelpTargetRole] = useState('');
  const [helpRequestMessage, setHelpRequestMessage] = useState('');
  const [helpFeedback, setHelpFeedback] = useState('');

  const fallbackOrderImages = [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=900&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1498804103079-a6351b050096?q=80&w=900&auto=format&fit=crop',
  ];

  const resolveOrderImage = (order, index) => {
    const mappedImage = cafeImageMap[order.cafeId];
    if (mappedImage) return mappedImage;
    return fallbackOrderImages[index % fallbackOrderImages.length];
  };
  const persistAddresses = (list, current = defaultAddress) => {
    setSavedAddresses(list);
    try {
      localStorage.setItem('savedAddresses', JSON.stringify(list));
    } catch {}
    if (!current && list.length > 0) current = list[0].full;
    setDefaultAddress(current);
    try {
      if (current) localStorage.setItem('currentAddress', current);
    } catch {}
  };
  const handleAddOrUpdateAddress = (e) => {
    e.preventDefault();
    const label = (addrLabel || (paymentDetails?.type || '') || 'Address').trim();
    const full = ([
      addrFull,
    ]).filter(Boolean).join(', ').trim();
    if (!full) return;
    if (editIndex != null) {
      const next = savedAddresses.map((a, i) => (i === editIndex ? { ...a, label, full } : a));
      persistAddresses(next, defaultAddress === savedAddresses[editIndex]?.full ? full : defaultAddress);
    } else {
      const next = [...savedAddresses, { label, full }];
      persistAddresses(next, defaultAddress || full);
    }
    setAddrLabel('');
    setAddrFull('');
    setAddrFormOpen(false);
    setEditIndex(null);
  };
  const startEditAddress = (index) => {
    setEditIndex(index);
    setAddrLabel(savedAddresses[index]?.label || '');
    setAddrFull(savedAddresses[index]?.full || '');
    setAddrFormOpen(true);
  };
  const deleteAddress = (index) => {
    const toDelete = savedAddresses[index];
    const next = savedAddresses.filter((_, i) => i !== index);
    const newDefault = defaultAddress === toDelete?.full ? next[0]?.full || '' : defaultAddress;
    persistAddresses(next, newDefault);
  };
  const makeDefault = (index) => {
    const full = savedAddresses[index]?.full;
    if (!full) return;
    setDefaultAddress(full);
    try {
      localStorage.setItem('currentAddress', full);
    } catch {}
  };

  const setTab = (t) => {
    setParams({ tab: t });
  };

  useEffect(() => {
    fetch('http://localhost:8080/api/cafe')
      .then((res) => res.json())
      .then((data) => {
        const cafes = Array.isArray(data) ? data : [];
        const nextMap = {};
        cafes.forEach((cafe, index) => {
          let image = cafe.imageUrl;
          if (image && image.startsWith('/')) {
            image = `http://localhost:8080${image}`;
          }
          nextMap[cafe.id] = image || fallbackOrderImages[index % fallbackOrderImages.length];
        });
        setCafeImageMap(nextMap);
      })
      .catch((err) => console.error('Failed to fetch cafe images', err));
  }, []);

  useEffect(() => {
    if (!user?.id || active !== 'orders') return;
    setOrdersLoading(true);
    fetch(`http://localhost:8080/api/orders/customer/${user.id}`)
      .then((res) => res.json())
      .then((data) => setCustomerOrders(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error('Failed to fetch customer orders', err);
        setCustomerOrders([]);
      })
      .finally(() => setOrdersLoading(false));
  }, [active, user?.id]);

  useEffect(() => {
    if (!user?.id || active !== 'favourites') return;
    setFavoritesLoading(true);
    fetch(`http://localhost:8080/api/favorites/user/${user.id}`)
      .then((res) => res.json())
      .then((data) => setFavoriteItems(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error('Failed to fetch favourites', err);
        setFavoriteItems([]);
      })
      .finally(() => setFavoritesLoading(false));
  }, [active, user?.id]);

  useEffect(() => {
    if (!user?.id || active !== 'tables') return;
    setBookingsLoading(true);
    fetch(`http://localhost:8080/api/bookings/customer/${user.id}`)
      .then((res) => res.json())
      .then((data) => setCustomerBookings(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error('Failed to fetch customer bookings', err);
        setCustomerBookings([]);
      })
      .finally(() => setBookingsLoading(false));
  }, [active, user?.id]);

  useEffect(() => {
    const cafeIds = [...new Set(customerOrders.map((order) => order.cafeId).filter(Boolean))];
    if (cafeIds.length === 0) return;

    Promise.all(
      cafeIds.map((cafeId) =>
        fetch(`http://localhost:8080/api/cafe/${cafeId}/menu`)
          .then((res) => res.json())
          .then((items) => [cafeId, Array.isArray(items) ? items : []])
          .catch(() => [cafeId, []])
      )
    ).then((entries) => {
      const nextMap = {};
      entries.forEach(([cafeId, items]) => {
        nextMap[cafeId] = items;
      });
      setMenuItemsByCafe(nextMap);
    });
  }, [customerOrders]);

  const resolveDynamicItemNames = (order, parsedItems) => {
    const cafeMenu = menuItemsByCafe[order.cafeId] || [];
    const usedIndexes = new Set();

    return parsedItems.map((item) => {
      const directName = item.name || item.itemName;
      if (directName) {
        return `${directName}${item.qty > 1 ? ` x${item.qty}` : ''}`;
      }

      const exactIdMatchIndex = cafeMenu.findIndex((menuItem, idx) =>
        !usedIndexes.has(idx) &&
        item.itemId != null &&
        menuItem.id === item.itemId
      );

      if (exactIdMatchIndex >= 0) {
        usedIndexes.add(exactIdMatchIndex);
        const exactIdMatch = cafeMenu[exactIdMatchIndex];
        return `${exactIdMatch.itemName}${item.qty > 1 ? ` x${item.qty}` : ''}`;
      }

      const exactPriceMatchIndex = cafeMenu.findIndex((menuItem, idx) =>
        !usedIndexes.has(idx) &&
        Number(menuItem.price) === Number(item.price)
      );

      if (exactPriceMatchIndex >= 0) {
        usedIndexes.add(exactPriceMatchIndex);
        const exactPriceMatch = cafeMenu[exactPriceMatchIndex];
        return `${exactPriceMatch.itemName}${item.qty > 1 ? ` x${item.qty}` : ''}`;
      }

      return `Item${item.qty > 1 ? ` x${item.qty}` : ''}`;
    }).join(', ');
  };

  const getCustomerOrderStatus = (status) => {
    const normalized = String(status || 'Pending').toLowerCase();

    if (normalized === 'pending') {
      return { label: 'Pending', className: 'status-pending' };
    }
    if (normalized === 'approved' || normalized === 'preparing' || normalized === 'in progress') {
      return { label: 'Preparing', className: 'status-preparing' };
    }
    if (normalized === 'ready' || normalized === 'prepared') {
      return { label: 'Prepared', className: 'status-prepared' };
    }
    if (normalized === 'delivered' || normalized === 'completed') {
      return { label: 'Delivered', className: 'status-delivered' };
    }
    if (normalized === 'cancelled') {
      return { label: 'Cancelled', className: 'status-cancelled' };
    }

    return { label: status || 'Pending', className: 'status-pending' };
  };

  const getCustomerBookingStatus = (status) => {
    const normalized = String(status || 'PENDING').toLowerCase();

    if (normalized === 'approved') {
      return { label: 'Approved', className: 'delivered' };
    }
    if (normalized === 'declined' || normalized === 'cancelled') {
      return { label: 'Cancelled', className: 'cancelled' };
    }

    return { label: 'Pending', className: '' };
  };

  const closeHelpModal = () => {
    setHelpModalOpen(false);
    setHelpModalStep('role');
    setSelectedHelpOrder(null);
    setHelpTargetRole('');
    setHelpRequestMessage('');
  };

  const buildDefaultHelpMessage = (role, order) => {
    if (!order) return '';

    if (role === 'chef') {
      return `Hello Chef, please review Order #${order.id} for ${order.cafe}. It has not started preparing yet.`;
    }

    return `Hello Waiter, please serve Order #${order.id} for ${order.cafe}. The food is prepared and I am waiting for service.`;
  };

  const openHelpModal = (order) => {
    setSelectedHelpOrder(order);
    setHelpTargetRole('');
    setHelpRequestMessage('');
    setHelpModalStep('role');
    setHelpModalOpen(true);
    setHelpFeedback('');
  };

  const handleHelpRoleSelect = (role) => {
    setHelpTargetRole(role);
    setHelpRequestMessage(buildDefaultHelpMessage(role, selectedHelpOrder));
    setHelpModalStep('compose');
  };

  const handleSendHelpRequest = () => {
    if (!selectedHelpOrder || !helpTargetRole || !helpRequestMessage.trim()) {
      return;
    }

    try {
      const existingAlerts = JSON.parse(localStorage.getItem(STAFF_HELP_ALERTS_KEY) || '[]');
      const customerName = profile.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() || user?.email || 'Customer';
      const nextAlert = {
        id: Date.now(),
        type: 'customer_help',
        recipientRole: helpTargetRole,
        cafeId: selectedHelpOrder.cafeId,
        cafeName: selectedHelpOrder.cafe,
        orderId: selectedHelpOrder.id,
        orderStatus: selectedHelpOrder.status,
        table: selectedHelpOrder.tableNumber || '-',
        customerId: user?.id ?? null,
        customerName,
        message: helpRequestMessage.trim(),
        timestamp: Date.now(),
        status: 'unread',
        targetStaffId: helpTargetRole === 'chef'
          ? selectedHelpOrder.assignedChefId ?? null
          : selectedHelpOrder.assignedWaiterId ?? null,
        targetStaffName: helpTargetRole === 'chef'
          ? selectedHelpOrder.assignedChefName ?? ''
          : selectedHelpOrder.assignedWaiterName ?? '',
      };

      localStorage.setItem(STAFF_HELP_ALERTS_KEY, JSON.stringify([...existingAlerts, nextAlert]));
      window.dispatchEvent(new Event('staffHelpAlertsChanged'));
      setHelpFeedback(`Request sent to the ${helpTargetRole}.`);
      closeHelpModal();
    } catch (error) {
      console.error('Failed to send help request', error);
      setHelpFeedback('Failed to send help request. Please try again.');
    }
  };

  const renderContent = () => {
    if (active === 'favourites') {
      return (
        <div className="card">
          <h3>Favourites</h3>
          {favoritesLoading && <p>Loading favourites...</p>}
          {!favoritesLoading && favoriteItems.length === 0 && (
            <p>You have not added any favourites yet.</p>
          )}
          <div className="favourites-list">
            {favoriteItems.map((item, index) => {
              let image = item.imageUrl;
              if (image && image.startsWith('/')) {
                image = `http://localhost:8080${image}`;
              }
              image = image || fallbackOrderImages[index % fallbackOrderImages.length];

              return (
                <div key={item.id} className="favourite-card">
                  <img src={image} alt={item.itemName} />
                  <div className="favourite-body">
                    <div className="favourite-cafe">{item.cafeName || `Cafe #${item.cafeId}`}</div>
                    <div className="favourite-title">{item.itemName}</div>
                    <div className="favourite-bottom">
                      <div className="favourite-price">{formatINR(item.price || 0)}</div>
                      <button
                        type="button"
                        className="btn primary"
                        onClick={() => navigate(`/cafe/${item.cafeId}`)}
                      >
                        View Cafe
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (active === 'tables') {
      const bookings = customerBookings.map((booking, index) => {
        const statusMeta = getCustomerBookingStatus(booking.status);
        const bookingDateTime = [booking.bookingDate, booking.bookingTime].filter(Boolean).join(' · ');

        return {
          id: booking.id,
          cafe: booking.cafeName || `Cafe #${booking.cafeId}`,
          cafeId: booking.cafeId,
          when: bookingDateTime || 'Upcoming booking',
          guests: booking.people || 0,
          table: booking.tableNumber || booking.tableId || '-',
          status: statusMeta.label,
          badgeClass: statusMeta.className,
          img: resolveOrderImage(booking, index),
        };
      });

      return (
        <div className="card">
          <h3>Tables Booked</h3>
          {bookingsLoading && <p>Loading booked tables...</p>}
          {!bookingsLoading && bookings.length === 0 && <p>No table bookings yet.</p>}
          <div className="booking-list">
            {bookings.map((b) => (
              <div key={b.id} className="booking-card">
                <img src={b.img} alt={b.cafe} />
                <div className="booking-body">
                  <div className="booking-title">{b.cafe}</div>
                  <div className="booking-sub">{b.when}</div>
                  <div className="booking-meta">
                    <span className="badge">{b.guests} guests</span>
                    <span className="badge">Table #{b.table}</span>
                    <span className={`badge ${b.badgeClass}`}>{b.status}</span>
                  </div>
                  <div className="booking-actions">
                    <button className="btn ghost">Get help</button>
                    <button className="btn primary" onClick={() => navigate(`/cafe/${b.cafeId || ''}`)}>
                      Book again
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    switch (active) {
      case 'orders':
        {
          const orders = customerOrders.map((order, index) => {
            let parsedItems = [];
            try {
              parsedItems = JSON.parse(order.itemsSummary || order.items || '[]');
            } catch {
              parsedItems = [];
            }
            const itemNames = parsedItems.length > 0
              ? resolveDynamicItemNames(order, parsedItems)
              : 'Order items';
            const statusMeta = getCustomerOrderStatus(order.status || order.orderStatus);
            return {
              id: order.id,
              cafe: order.cafeName || `Cafe #${order.cafeId}`,
              img: resolveOrderImage(order, index),
              items: itemNames,
              total: order.totalAmount || order.price || 0,
              status: order.status || order.orderStatus || 'Pending',
              statusLabel: statusMeta.label,
              statusClassName: statusMeta.className,
              deliveredOn: order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '',
              cafeId: order.cafeId,
              tableNumber: order.tableNumber || order.table || '-',
              assignedChefId: order.assignedChefId ?? null,
              assignedChefName: order.assignedChefName ?? '',
              assignedWaiterId: order.assignedWaiterId ?? null,
              assignedWaiterName: order.assignedWaiterName ?? '',
            };
          });
          return (
            <div className="card">
              <h3>Past Orders</h3>
              {ordersLoading && <p>Loading orders...</p>}
              {!ordersLoading && orders.length === 0 && <p>No orders yet.</p>}
              <div className="customer-orders-list">
                {orders.map((o) => (
                  <div key={o.id} className="customer-order-card">
                    <img src={o.img} alt={o.cafe} />
                    <div className="customer-order-card-body">
                      <div className="customer-order-card-title">{o.cafe}</div>
                      <div className="customer-order-card-sub">{o.items}</div>
                      <div className="customer-order-meta">
                        <span className="customer-order-date-label">{o.deliveredOn ? `Ordered on ${o.deliveredOn}` : 'Recent order'}</span>
                      </div>
                      <div className="customer-order-bottom">
                      <div className="customer-order-total">{formatINR(o.total)}</div>
                        <div className="customer-order-actions">
                          <button className={`btn order-status-btn ${o.statusClassName}`} type="button">
                            {o.statusLabel}
                          </button>
                          <button className="btn ghost" type="button" onClick={() => openHelpModal(o)}>
                            Help
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
      case 'favourites':
        return <div className="card"><h3>Favourites</h3><p>You haven’t added any favourites yet.</p></div>;
      case 'tables':
        {
          const bookings = [
            {
              id: 201,
              cafe: 'Coffee House (Downtown)',
              when: '2026-03-05 · 07:30 PM',
              guests: 2,
              table: 4,
              status: 'Completed',
              img: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=900&auto=format&fit=crop'
            },
            {
              id: 202,
              cafe: 'Brew & Grind (Uptown)',
              when: '2026-02-14 · 06:00 PM',
              guests: 4,
              table: 7,
              status: 'Completed',
              img: 'https://images.unsplash.com/photo-1453614512568-c4024d13c247?q=80&w=900&auto=format&fit=crop'
            },
            {
              id: 203,
              cafe: 'The Daily Roast (Midtown)',
              when: '2026-01-20 · 08:15 PM',
              guests: 3,
              table: 2,
              status: 'Cancelled',
              img: 'https://images.unsplash.com/photo-1517705008128-361805f42e86?q=80&w=900&auto=format&fit=crop'
            }
          ];
          return (
            <div className="card">
              <h3>Tables Booked</h3>
              <div className="booking-list">
                {bookings.map(b => (
                  <div key={b.id} className="booking-card">
                    <img src={b.img} alt={b.cafe} />
                    <div className="booking-body">
                      <div className="booking-title">{b.cafe}</div>
                      <div className="booking-sub">{b.when}</div>
                      <div className="booking-meta">
                        <span className="badge">{b.guests} guests</span>
                        <span className="badge">Table #{b.table}</span>
                        <span className={`badge ${b.status === 'Cancelled' ? 'cancelled' : 'delivered'}`}>{b.status}</span>
                      </div>
                      <div className="booking-actions">
                        <button className="btn ghost">Get help</button>
                        <button className="btn primary">Book again</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
      case 'payments':
        return (
          <div className="card payments-card">
            <h3>Payment Methods</h3>
            <p className="muted">Choose your preferred payment option</p>
            <div className="payments-list">
              <label className={`pay-option ${paymentMethod === 'phonepe' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="phonepe"
                  checked={paymentMethod === 'phonepe'}
                  onChange={() => setPaymentMethod('phonepe')}
                />
                <span className="pay-left">
                  <span className="pay-icon">📲</span>
                  <span className="pay-texts">
                    <span className="pay-title">PhonePe</span>
                    <span className="pay-sub">UPI</span>
                  </span>
                </span>
                <span className="pay-check">✓</span>
              </label>

              <label className={`pay-option ${paymentMethod === 'gpay' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="gpay"
                  checked={paymentMethod === 'gpay'}
                  onChange={() => setPaymentMethod('gpay')}
                />
                <span className="pay-left">
                  <span className="pay-icon">💳</span>
                  <span className="pay-texts">
                    <span className="pay-title">GPay</span>
                    <span className="pay-sub">UPI</span>
                  </span>
                </span>
                <span className="pay-check">✓</span>
              </label>

              <label className={`pay-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span className="pay-left">
                  <span className="pay-icon">💵</span>
                  <span className="pay-texts">
                    <span className="pay-title">Cash on Delivery</span>
                    <span className="pay-sub">Pay in cash</span>
                  </span>
                </span>
                <span className="pay-check">✓</span>
              </label>

              <label className={`pay-option ${paymentMethod === 'other' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="payment"
                  value="other"
                  checked={paymentMethod === 'other'}
                  onChange={() => setPaymentMethod('other')}
                />
                <span className="pay-left">
                  <span className="pay-icon">⚙️</span>
                  <span className="pay-texts">
                    <span className="pay-title">Other</span>
                    <span className="pay-sub">Custom</span>
                  </span>
                </span>
                <span className="pay-check">✓</span>
              </label>
            </div>
            {paymentMethod && (
              <div className="pay-detail">
                {['phonepe', 'gpay'].includes(paymentMethod) && (
                  <div className="pay-field">
                    <label>UPI ID</label>
                    <input
                      className="pay-input"
                      type="text"
                      value={paymentDetails.upiId || ''}
                      onChange={(e) => setPaymentDetails(prev => ({ ...prev, upiId: e.target.value }))}
                      placeholder="name@bank"
                    />
                  </div>
                )}
                {paymentMethod === 'cod' && (
                  <div className="pay-note">
                    Cash on Delivery selected. Ensure your address is updated in your profile.
                  </div>
                )}
                {paymentMethod === 'other' && (
                  <div className="pay-field">
                    <label>Notes</label>
                    <textarea
                      className="pay-input"
                      rows="3"
                      value={paymentDetails.notes || ''}
                      onChange={(e) => setPaymentDetails(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="Add instructions or method details"
                    />
                  </div>
                )}
                <div className="pay-actions">
                  <button className="btn ghost" onClick={() => { setPaymentMethod(''); setPaymentDetails({}); }}>Clear</button>
                  <button className="btn primary" onClick={savePayment}>Save Preference</button>
                </div>
              </div>
            )}
            {!paymentMethod && (
              <div className="muted">No payment method selected</div>
            )}
            {localStorage.getItem('customerPaymentMethod') && (
              <div className="pay-summary">
                <div className="summary-title">Saved preference</div>
                <div className="summary-row">
                  <div className="summary-key">Method</div>
                  <div className="summary-val">{localStorage.getItem('customerPaymentMethod')}</div>
                </div>
              </div>
            )}
          </div>
        );
      case 'addresses':
        return (
          <div className="card">
            <h3>Addresses</h3>
            <p className="muted">Manage your delivery addresses. Set a default for quick checkout.</p>
            <div className="address-list">
              {savedAddresses.length > 0 ? (
                savedAddresses.map((a, idx) => (
                  <div key={idx} className="address-item">
                    <div className="addr-main">
                      <div className="addr-label">{a.label || 'Address'}</div>
                      <div className="addr-full">{a.full}</div>
                      {defaultAddress === a.full && <span className="addr-badge">Default</span>}
                    </div>
                    <div className="addr-actions">
                      {defaultAddress !== a.full && (
                        <button className="btn ghost" onClick={() => makeDefault(idx)}>Make Default</button>
                      )}
                      <button className="btn ghost" onClick={() => startEditAddress(idx)}>Edit</button>
                      <button className="btn ghost" onClick={() => deleteAddress(idx)}>Delete</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="muted">No saved addresses yet.</div>
              )}
            </div>
            {!addrFormOpen ? (
              <div className="addr-add-row">
                <button className="btn primary" onClick={() => { setAddrFormOpen(true); setEditIndex(null); }}>Add new address</button>
              </div>
            ) : (
              <form className="addr-form" onSubmit={handleAddOrUpdateAddress}>
                <div className="addr-type-pills">
                  <button type="button" className={`pill ${addrLabel.toLowerCase()==='home' ? 'active' : ''}`} onClick={() => setAddrLabel('Home')}>Home</button>
                  <button type="button" className={`pill ${addrLabel.toLowerCase()==='work' ? 'active' : ''}`} onClick={() => setAddrLabel('Work')}>Work</button>
                  <button type="button" className={`pill ${addrLabel.toLowerCase()==='other' ? 'active' : ''}`} onClick={() => setAddrLabel('Other')}>Other</button>
                </div>
                <div className="addr-form-grid-advanced">
                  <input type="text" className="addr-input" placeholder="House / Flat No." value={addrFull.split(',')[0] || ''} onChange={(e) => {
                    const parts = addrFull.split(',').map(s => s.trim());
                    parts[0] = e.target.value;
                    setAddrFull(parts.join(', ').replace(/(^, |, ,)/g, '').trim());
                  }} />
                  <input type="text" className="addr-input" placeholder="Area / Street" value={addrFull.split(',')[1] || ''} onChange={(e) => {
                    const parts = addrFull.split(',').map(s => s.trim());
                    parts[1] = e.target.value;
                    setAddrFull(parts.join(', ').replace(/(^, |, ,)/g, '').trim());
                  }} />
                  <input type="text" className="addr-input" placeholder="District" value={addrFull.split(',')[2] || ''} onChange={(e) => {
                    const parts = addrFull.split(',').map(s => s.trim());
                    parts[2] = e.target.value;
                    setAddrFull(parts.join(', ').replace(/(^, |, ,)/g, '').trim());
                  }} />
                  <input type="text" className="addr-input" placeholder="City" value={addrFull.split(',')[3] || ''} onChange={(e) => {
                    const parts = addrFull.split(',').map(s => s.trim());
                    parts[3] = e.target.value;
                    setAddrFull(parts.join(', ').replace(/(^, |, ,)/g, '').trim());
                  }} />
                  <input type="text" className="addr-input" placeholder="State" value={addrFull.split(',')[4] || ''} onChange={(e) => {
                    const parts = addrFull.split(',').map(s => s.trim());
                    parts[4] = e.target.value;
                    setAddrFull(parts.join(', ').replace(/(^, |, ,)/g, '').trim());
                  }} />
                  <input type="text" className="addr-input" placeholder="Pin Code" value={addrFull.split(',')[5] || ''} onChange={(e) => {
                    const parts = addrFull.split(',').map(s => s.trim());
                    parts[5] = e.target.value;
                    setAddrFull(parts.join(', ').replace(/(^, |, ,)/g, '').trim());
                  }} />
                </div>
                <div className="addr-form-actions">
                  <button type="button" className="btn ghost" onClick={() => { setAddrFormOpen(false); setEditIndex(null); setAddrLabel(''); setAddrFull(''); }}>Cancel</button>
                  <button type="submit" className="btn primary">{editIndex != null ? 'Save' : 'Add Address'}</button>
                </div>
              </form>
            )}
          </div>
        );
      case 'settings':
        return <div className="card"><h3>Settings</h3><p>Update preferences and notifications.</p></div>;
      default:
        return null;
    }
  };

  return (
    <div className="account-page">
      <div className="account-hero">
        <div className="account-title">
          <div className="account-name">Your Profile</div>
          <div className="account-sub">Welcome back</div>
        </div>
        <button className="btn edit-btn" onClick={() => navigate('/customer-account/edit')}>Edit Profile</button>
      </div>
      {helpFeedback && (
        <div className="customer-help-feedback" role="status" aria-live="polite">
          {helpFeedback}
        </div>
      )}

      <div className="account-body">
        <aside className="account-sidebar">
          <ul>
            <li className={active === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Orders</li>
            <li className={active === 'tables' ? 'active' : ''} onClick={() => setTab('tables')}>Tables Booked</li>
            <li className={active === 'favourites' ? 'active' : ''} onClick={() => setTab('favourites')}>Favourites</li>
            <li className={active === 'payments' ? 'active' : ''} onClick={() => setTab('payments')}>Payments</li>
            <li className={active === 'addresses' ? 'active' : ''} onClick={() => setTab('addresses')}>Addresses</li>
            <li className={active === 'settings' ? 'active' : ''} onClick={() => setTab('settings')}>Settings</li>
          </ul>
        </aside>
        <main className="account-content">
          {renderContent()}
        </main>
      </div>
      {drawerOpen && (
        <div className="drawer-overlay" onClick={() => setDrawerOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <button className="icon-btn" onClick={() => setDrawerOpen(false)}>✕</button>
              <div className="drawer-title">Edit profile</div>
            </div>
            <div className="drawer-section">
              <div className="drawer-label">Phone number</div>
              {!editPhone ? (
                <div className="drawer-row">
                  <div className="drawer-value">{phone || 'Not set'}</div>
                  <button className="link-btn" onClick={() => setEditPhone(true)}>Change</button>
                </div>
              ) : (
                <div className="drawer-edit">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                  />
                  <div className="drawer-actions">
                    <button className="btn ghost" onClick={() => setEditPhone(false)}>Cancel</button>
                    <button className="btn primary" onClick={savePhone}>Save</button>
                  </div>
                </div>
              )}
            </div>
            <div className="drawer-divider" />
            <div className="drawer-section">
              <div className="drawer-label">Email id</div>
              {!editEmail ? (
                <div className="drawer-row">
                  <div className="drawer-value">{email || 'Not set'}</div>
                  <button className="link-btn" onClick={() => setEditEmail(true)}>Change</button>
                </div>
              ) : (
                <div className="drawer-edit">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email"
                  />
                  <div className="drawer-actions">
                    <button className="btn ghost" onClick={() => setEditEmail(false)}>Cancel</button>
                    <button className="btn primary" onClick={saveEmail}>Save</button>
                  </div>
                </div>
              )}
            </div>
            <div className="drawer-divider" />
            <div className="drawer-section">
              <div className="drawer-label">Personal details</div>
              <div className="drawer-edit">
                <input
                  type="text"
                  value={profile.fullName || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Full name"
                />
                <select
                  value={profile.gender || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, gender: e.target.value }))}
                >
                  <option value="">Select gender</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
                <input
                  type="date"
                  value={profile.dob || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, dob: e.target.value }))}
                />
              </div>
            </div>
            <div className="drawer-section">
              <div className="drawer-label">Address</div>
              <div className="drawer-edit">
                <input
                  type="text"
                  value={profile.address1 || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, address1: e.target.value }))}
                  placeholder="Address line 1"
                />
                <input
                  type="text"
                  value={profile.address2 || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, address2: e.target.value }))}
                  placeholder="Address line 2"
                />
                <input
                  type="text"
                  value={profile.city || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, city: e.target.value }))}
                  placeholder="City"
                />
                <input
                  type="text"
                  value={profile.state || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, state: e.target.value }))}
                  placeholder="State/Province"
                />
                <input
                  type="text"
                  value={profile.postalCode || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, postalCode: e.target.value }))}
                  placeholder="Postal code"
                />
                <input
                  type="text"
                  value={profile.country || ''}
                  onChange={(e) => setProfile(prev => ({ ...prev, country: e.target.value }))}
                  placeholder="Country"
                />
              </div>
            </div>
            <div className="drawer-section">
              <div className="drawer-label">Preferences</div>
              <div className="drawer-edit">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={!!profile.veg}
                    onChange={(e) => setProfile(prev => ({ ...prev, veg: e.target.checked }))}
                  />
                  Vegetarian preference
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={!!profile.newsletter}
                    onChange={(e) => setProfile(prev => ({ ...prev, newsletter: e.target.checked }))}
                  />
                  Subscribe to newsletter
                </label>
              </div>
            </div>
            <div className="drawer-actions">
              <button className="btn ghost" onClick={useSampleData}>Use sample data</button>
              <button className="btn primary" onClick={saveProfile}>Save profile</button>
            </div>
          </aside>
        </div>
      )}
      {helpModalOpen && selectedHelpOrder && (
        <div className="customer-help-overlay" onClick={closeHelpModal}>
          <div className="customer-help-modal" onClick={(e) => e.stopPropagation()}>
            <div className="customer-help-header">
              <div>
                <h3>Order Help</h3>
                <p>
                  Order #{selectedHelpOrder.id} for {selectedHelpOrder.cafe}
                </p>
              </div>
              <button className="icon-btn" type="button" onClick={closeHelpModal}>x</button>
            </div>

            {helpModalStep === 'role' && (
              <div className="customer-help-step">
                <p className="customer-help-copy">Choose who should receive your request.</p>
                <div className="customer-help-role-grid">
                  <button
                    type="button"
                    className="customer-help-role-card"
                    disabled={!getHelpOptionsForStatus(selectedHelpOrder.status).includes('chef')}
                    onClick={() => handleHelpRoleSelect('chef')}
                  >
                    <span className="customer-help-role-title">Chef</span>
                    <span className="customer-help-role-subtitle">For orders not started yet.</span>
                  </button>
                  <button
                    type="button"
                    className="customer-help-role-card"
                    disabled={!getHelpOptionsForStatus(selectedHelpOrder.status).includes('waiter')}
                    onClick={() => handleHelpRoleSelect('waiter')}
                  >
                    <span className="customer-help-role-title">Waiter</span>
                    <span className="customer-help-role-subtitle">For prepared food waiting to be served.</span>
                  </button>
                </div>
                {getHelpOptionsForStatus(selectedHelpOrder.status).length === 0 && (
                  <p className="customer-help-note">
                    Help requests are available before preparation starts or after the order is prepared.
                  </p>
                )}
              </div>
            )}

            {helpModalStep === 'compose' && (
              <div className="customer-help-step">
                <button className="customer-help-back" type="button" onClick={() => setHelpModalStep('role')}>
                  Back
                </button>
                <p className="customer-help-copy">
                  Send this request to the {helpTargetRole}.
                </p>
                <textarea
                  className="customer-help-textarea"
                  rows="5"
                  value={helpRequestMessage}
                  onChange={(e) => setHelpRequestMessage(e.target.value)}
                />
                <button className="btn primary customer-help-send" type="button" onClick={handleSendHelpRequest}>
                  Send Request
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerAccount;
