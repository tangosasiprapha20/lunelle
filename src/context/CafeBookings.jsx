/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "meow-chill-cafe.bookings";
export const MAX_GUESTS_PER_SLOT = 10;
export const BOOKING_SLOTS = [
  { start: "10:00", end: "12:00" },
  { start: "12:00", end: "14:00" },
  { start: "14:00", end: "16:00" },
  { start: "16:00", end: "18:00" },
  { start: "18:00", end: "20:00" },
];

const BookingsContext = createContext(null);

function readBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistBookings(bookings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function isActive(booking) {
  return booking.status !== "cancelled";
}

export function CafeBookingsProvider({ children }) {
  const [bookings, setBookings] = useState(readBookings);

  useEffect(() => {
    const syncBookings = (event) => {
      if (event.key !== STORAGE_KEY) return;
      try {
        const saved = event.newValue ? JSON.parse(event.newValue) : [];
        setBookings(Array.isArray(saved) ? saved : []);
      } catch {
        setBookings([]);
      }
    };
    window.addEventListener("storage", syncBookings);
    return () => window.removeEventListener("storage", syncBookings);
  }, []);

  const createBooking = (details) => {
    const occupied = bookings
      .filter(
        (booking) =>
          isActive(booking) &&
          booking.date === details.date &&
          booking.time === details.time
      )
      .reduce((sum, booking) => sum + Number(booking.guests || 0), 0);

    if (occupied + details.guests > MAX_GUESTS_PER_SLOT) {
      return {
        ok: false,
        message: "รอบเวลานี้มีผู้จองเต็มแล้ว กรุณาเลือกรอบอื่น",
      };
    }

    const booking = {
      ...details,
      id: `MC-${Date.now().toString(36).toUpperCase()}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    const nextBookings = [booking, ...bookings];
    persistBookings(nextBookings);
    setBookings(nextBookings);
    return { ok: true, booking };
  };

  const cancelBooking = (id) => {
    const booking = bookings.find((item) => item.id === id);
    if (!booking || booking.status !== "pending") return false;
    const nextBookings = bookings.map((item) =>
      item.id === id
        ? { ...item, status: "cancelled", cancelledAt: new Date().toISOString() }
        : item
    );
    persistBookings(nextBookings);
    setBookings(nextBookings);
    return true;
  };

  return (
    <BookingsContext.Provider value={{ bookings, createBooking, cancelBooking }}>
      {children}
    </BookingsContext.Provider>
  );
}

export function useCafeBookings() {
  const context = useContext(BookingsContext);
  if (!context) {
    throw new Error("useCafeBookings ต้องอยู่ภายใต้ CafeBookingsProvider");
  }
  return context;
}
