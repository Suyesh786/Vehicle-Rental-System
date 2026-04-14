#include "vehicle.h"

#include <sstream>
#include <utility>

// ─────────────────────────────────────────────
//  Vehicle base
// ─────────────────────────────────────────────
Vehicle::Vehicle(std::string name, double rentPerDay, bool available)
    : name(std::move(name)), rentPerDay(rentPerDay), available(available) {}

double Vehicle::calculateRent(int days) const { return rentPerDay * days; }

const std::string& Vehicle::getName() const { return name; }
double Vehicle::getRentPerDay() const { return rentPerDay; }
bool Vehicle::isAvailable() const { return available; }
void Vehicle::setAvailable(bool val) { available = val; }

// ─────────────────────────────────────────────
//  Car: +₹200 fixed service fee
// ─────────────────────────────────────────────
double Car::calculateRent(int days) const {
  constexpr double kCarServiceFee = 200.0;
  return (rentPerDay * days) + kCarServiceFee;
}

// ─────────────────────────────────────────────
//  Bike: base rent only
// ─────────────────────────────────────────────
double Bike::calculateRent(int days) const { return rentPerDay * days; }

// ─────────────────────────────────────────────
//  Truck: +₹500 fixed service fee
// ─────────────────────────────────────────────
double Truck::calculateRent(int days) const {
  constexpr double kTruckServiceFee = 500.0;
  return (rentPerDay * days) + kTruckServiceFee;
}

// ─────────────────────────────────────────────
//  BookingManager
// ─────────────────────────────────────────────
BookingManager& BookingManager::instance() {
  static BookingManager inst;
  return inst;
}

int BookingManager::addBooking(const std::string& vehicleType,
                               const std::string& vehicleName,
                               double rentPerDay,
                               int days,
                               double totalRent) {
  Booking b;
  b.id          = nextId_++;
  b.vehicleType = vehicleType;
  b.vehicleName = vehicleName;
  b.rentPerDay  = rentPerDay;
  b.days        = days;
  b.totalRent   = totalRent;
  b.status      = "active";
  bookings_.push_back(b);
  return b.id;
}

bool BookingManager::cancelBooking(int bookingId) {
  for (auto& b : bookings_) {
    if (b.id == bookingId && b.status == "active") {
      b.status = "cancelled";
      return true;
    }
  }
  return false;
}

const std::vector<Booking>& BookingManager::getBookings() const {
  return bookings_;
}

std::string BookingManager::getBookingsJson() const {
  std::ostringstream oss;
  oss << "[";
  for (std::size_t i = 0; i < bookings_.size(); ++i) {
    const auto& b = bookings_[i];
    if (i > 0) oss << ",";
    oss << "{"
        << "\"id\":" << b.id << ","
        << "\"vehicleType\":\"" << b.vehicleType << "\","
        << "\"vehicleName\":\"" << b.vehicleName << "\","
        << "\"rentPerDay\":" << b.rentPerDay << ","
        << "\"days\":" << b.days << ","
        << "\"totalRent\":" << b.totalRent << ","
        << "\"status\":\"" << b.status << "\""
        << "}";
  }
  oss << "]";
  return oss.str();
}

int BookingManager::getActiveCount() const {
  int count = 0;
  for (const auto& b : bookings_)
    if (b.status == "active") ++count;
  return count;
}
