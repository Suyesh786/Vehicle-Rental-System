#ifndef VEHICLE_H
#define VEHICLE_H

#include <string>
#include <vector>

// ─────────────────────────────────────────────
//  Booking record
// ─────────────────────────────────────────────
struct Booking {
  int id;
  std::string vehicleType;
  std::string vehicleName;
  double rentPerDay;
  int days;
  double totalRent;
  std::string status; // "active" | "completed" | "cancelled"
};

// ─────────────────────────────────────────────
//  Base Vehicle
// ─────────────────────────────────────────────
class Vehicle {
protected:
  std::string name;
  double rentPerDay;
  bool available;

public:
  Vehicle(std::string name, double rentPerDay, bool available = true);
  virtual ~Vehicle() = default;

  virtual double calculateRent(int days) const;
  virtual std::string getType() const = 0;

  const std::string& getName() const;
  double getRentPerDay() const;
  bool isAvailable() const;
  void setAvailable(bool val);
};

// ─────────────────────────────────────────────
//  Derived: Car (base rent + ₹200 service fee)
// ─────────────────────────────────────────────
class Car : public Vehicle {
public:
  using Vehicle::Vehicle;
  double calculateRent(int days) const override;
  std::string getType() const override { return "car"; }
};

// ─────────────────────────────────────────────
//  Derived: Bike (base rent only)
// ─────────────────────────────────────────────
class Bike : public Vehicle {
public:
  using Vehicle::Vehicle;
  double calculateRent(int days) const override;
  std::string getType() const override { return "bike"; }
};

// ─────────────────────────────────────────────
//  Derived: Truck (base rent + ₹500 service fee)
// ─────────────────────────────────────────────
class Truck : public Vehicle {
public:
  using Vehicle::Vehicle;
  double calculateRent(int days) const override;
  std::string getType() const override { return "truck"; }
};

// ─────────────────────────────────────────────
//  Booking Manager (singleton-style registry)
// ─────────────────────────────────────────────
class BookingManager {
public:
  static BookingManager& instance();

  int addBooking(const std::string& vehicleType,
                 const std::string& vehicleName,
                 double rentPerDay,
                 int days,
                 double totalRent);

  bool cancelBooking(int bookingId);
  const std::vector<Booking>& getBookings() const;
  std::string getBookingsJson() const;
  int getActiveCount() const;

private:
  BookingManager() = default;
  std::vector<Booking> bookings_;
  int nextId_{1};
};

#endif
