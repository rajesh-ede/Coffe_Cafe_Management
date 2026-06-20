import React, { useState, useEffect } from "react";
import { updateReservationStatus } from "../../api/api";
import "./ReservationManagement.css";

const getReservationStatusClass = (status) => {
  const normalized = String(status || "UNKNOWN").toLowerCase();

  if (normalized.includes("pending")) return "pending";
  if (normalized.includes("approve")) return "approved";
  if (normalized.includes("declin") || normalized.includes("reject")) return "declined";
  if (normalized.includes("complete")) return "completed";

  return "neutral";
};

const ReservationManagement = ({ cafeId: selectedCafeId, onSuccess }) => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Fetch reservations whenever cafeId changes
  useEffect(() => {
    if (!selectedCafeId) {
      setReservations([]);
      setLoading(false);
      return;
    }

    const fetchReservations = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`http://localhost:8080/api/bookings/cafe/${selectedCafeId}`);
        if (!res.ok) throw new Error("Failed to fetch bookings");
        const data = await res.json();
        setReservations(data);
      } catch (err) {
        console.error(err);
        setError("Could not load booking requests");
        setReservations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReservations();
  }, [selectedCafeId]);

  const updateBooking = async (id, status) => {
    setActionLoadingId(id);
    setError("");
    try {
      const updated = await updateReservationStatus(id, status);
      setReservations((prev) =>
        prev.map((reservation) =>
          reservation.id === id ? { ...reservation, ...updated } : reservation
        )
      );
      onSuccess?.(`Reservation ${String(status).toLowerCase()} successfully.`);
    } catch (err) {
      console.error(err);
      setError("Could not update booking status");
    } finally {
      setActionLoadingId(null);
    }
  };

  const approve = async (id) => {
    await updateBooking(id, "APPROVED");
  };

  const decline = async (id) => {
    await updateBooking(id, "DECLINED");
  };

  return (
    <div className="reservation-management-section">
      <h3 className="reservation-title">Table Booking Requests</h3>

      {loading && <p>Loading booking requests...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && reservations.length === 0 && <p>No booking requests yet</p>}

      <div className="reservations-grid">
        <div className="reservations-header">
          <div>ID</div>
          <div>Customer</div>
          <div>Date & Time</div>
          <div>Status</div>
          <div>Approve</div>
          <div>Decline</div>
        </div>

        {reservations.map((r) => (
          <div key={r.id} className="reservation-row">
            <div>{r.id}</div>
            <div>
              <strong>{r.name}</strong>
              <div>{r.phone}</div>
              <div>{r.tableNumber ? `Table ${r.tableNumber}` : 'Table pending'}</div>
            </div>
            <div>{`${r.bookingDate || '-'} ${r.bookingTime || ''}`.trim()}</div>
            <div>
              <span className={`reservation-status-pill ${getReservationStatusClass(r.status)}`}>
                {r.status || "Pending"}
              </span>
            </div>
            <button
              className="reservation-btn reservation-approve"
              onClick={() => approve(r.id)}
              disabled={actionLoadingId === r.id || String(r.status).toUpperCase() === "APPROVED"}
            >
              {actionLoadingId === r.id ? "Updating..." : "Approve"}
            </button>
            <button
              className="reservation-btn reservation-decline"
              onClick={() => decline(r.id)}
              disabled={actionLoadingId === r.id || String(r.status).toUpperCase() === "DECLINED"}
            >
              {actionLoadingId === r.id ? "Updating..." : "Decline"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReservationManagement;




// import React, { useState, useEffect } from "react";
// import { updateReservationStatus } from "../../api/api";
// import "./ReservationManagement.css";

// const ReservationManagement = () => {

//   const [reservations, setReservations] = useState([]);
//   const [cafeId, setCafeId] = useState(localStorage.getItem("cafeId"));

// useEffect(() => {
//   const handleCafeChange = () => setCafeId(localStorage.getItem("cafeId"));
//   window.addEventListener("cafeChanged", handleCafeChange);
//   return () => window.removeEventListener("cafeChanged", handleCafeChange);
// }, []);

//   // ⭐ FETCH RESERVATIONS BASED ON SELECTED CAFE
//   const fetchReservations = async () => {

//     const cafeId = localStorage.getItem("cafeId");

//     if (!cafeId) return;

//     try {

//       const res = await fetch(`http://localhost:8080/api/reservations/cafe/${cafeId}`);
//       const data = await res.json();

//       setReservations(data);

//     } catch (err) {

//       console.error("Error fetching reservations:", err);

//     }

//   };

//   // ⭐ LOAD RESERVATIONS ON PAGE LOAD
//   // useEffect(() => {

//   //   fetchReservations();

//   // }, []);
//   useEffect(() => {
//   if (!cafeId) return;
//   fetchReservations();
// }, [cafeId]);


//   // ⭐ RELOAD WHEN CAFE CHANGES
//   useEffect(() => {

//     const handleCafeChange = () => {

//       fetchReservations();

//     };

//     window.addEventListener("cafeChanged", handleCafeChange);

//     return () => {

//       window.removeEventListener("cafeChanged", handleCafeChange);

//     };

//   }, []);

//   const approve = async (id) => {

//     await updateReservationStatus(id, "Approved");

//     // setReservations(
//     //   reservations.map((r) =>
//     //     r.id === id ? { ...r, status: "Approved" } : r
//     //   )
//     // );
//     setReservations(prev => prev.map(r => r.id === id ? { ...r, status: "Approved" } : r));


//   };

//   const decline = async (id) => {

//     await updateReservationStatus(id, "Declined");

//     setReservations(
//       reservations.map((r) =>
//         r.id === id ? { ...r, status: "Declined" } : r
//       )
//     );

//   };

//   return (

//     <div className="reservation-management-section">

//       <h3 className="reservation-title">Reservations</h3>

//       <div className="reservations-grid">

//         <div className="reservations-header">
//           <div>ID</div>
//           <div>Customer</div>
//           <div>Date</div>
//           <div>Status</div>
//           <div>Approve</div>
//           <div>Decline</div>
//         </div>

//         {reservations.map((r) => (

//           <div key={r.id} className="reservation-row">

//             <div>{r.id}</div>

//             <div>{r.customer}</div>

//             <div>{r.date}</div>

//             <div className="reservation-status">
//               {r.status}
//             </div>

//             <button
//               className="reservation-btn reservation-approve"
//               onClick={() => approve(r.id)}
//             >
//               Approve
//             </button>

//             <button
//               className="reservation-btn reservation-decline"
//               onClick={() => decline(r.id)}
//             >
//               Decline
//             </button>

//           </div>

//         ))}

//       </div>

//     </div>

//   );

// };

// export default ReservationManagement;
