#include "vehicle.h"
#include "webview.h"
#include "json.hpp" // nlohmann/json

#include <algorithm>
#include <cctype>
#include <filesystem>
#include <iostream>
#include <memory>
#include <string>

namespace {
constexpr int kWindowWidth  = 1100;
constexpr int kWindowHeight = 700;

std::string toLower(std::string value) {
  std::transform(value.begin(), value.end(), value.begin(),
                 [](unsigned char ch) { return static_cast<char>(std::tolower(ch)); });
  return value;
}

std::unique_ptr<Vehicle> createVehicle(const std::string& vehicleType, double rentPerDay) {
  const std::string norm = toLower(vehicleType);
  if (norm == "car")   return std::make_unique<Car>("Selected Car", rentPerDay);
  if (norm == "bike")  return std::make_unique<Bike>("Selected Bike", rentPerDay);
  if (norm == "truck") return std::make_unique<Truck>("Selected Truck", rentPerDay);
  return nullptr;
}

std::string toFileUrl(const std::filesystem::path& filePath) {
  const std::string absolute = std::filesystem::absolute(filePath).generic_string();
#ifdef _WIN32
  return "file:///" + absolute;
#else
  return "file:///" + absolute;   // BUG 1 FIX: was "file://" (missing slash) → absolute paths need 3 slashes
#endif
}
} // namespace

int main() {
  try {
    webview::webview window(true, nullptr);
    window.set_title("DriveEase · Vehicle Rental System");
    window.set_size(kWindowWidth, kWindowHeight, WEBVIEW_HINT_NONE);

    // ── calculateRent ──────────────────────────────────────────────────────
    window.bind("calculateRent", [](const std::string& req) -> std::string {
      try {
        auto j = nlohmann::json::parse(req);
        std::string type = j.at(0).get<std::string>();
        double rent = j.at(1).get<double>();
        int days = j.at(2).get<int>();

        const double safeRent = std::max(0.0, rent);
        const int safeDays = std::max(0, days);
        auto vehicle = createVehicle(type, safeRent);
        double result = vehicle ? vehicle->calculateRent(safeDays) : 0.0;
        return nlohmann::json(result).dump();
      } catch (...) { return "0.0"; }
    });

    // ── confirmBooking ─────────────────────────────────────────────────────
    window.bind("confirmBooking", [](const std::string& req) -> std::string {
      try {
        auto j = nlohmann::json::parse(req);
        std::string type = j.at(0).get<std::string>();
        std::string name = j.at(1).get<std::string>();
        double rent = j.at(2).get<double>();
        int days = j.at(3).get<int>();
        double total = j.at(4).get<double>();

        int newId = BookingManager::instance().addBooking(type, name, rent, days, total);
        return nlohmann::json(newId).dump();
      } catch (...) { return "-1"; }
    });

    // ── cancelBooking ──────────────────────────────────────────────────────
    window.bind("cancelBooking", [](const std::string& req) -> std::string {
      try {
        auto j = nlohmann::json::parse(req);
        int bId = j.at(0).get<int>();
        bool success = BookingManager::instance().cancelBooking(bId);
        return nlohmann::json(success).dump();
      } catch (...) { return "false"; }
    });

    // ── getBookings ────────────────────────────────────────────────────────
    window.bind("getBookings", [](const std::string& /*req*/) -> std::string {
      // BUG 2 FIX: was nlohmann::json(jsonArrayStr).dump() which double-encodes the JSON array
      // as a JSON string. The raw array string must be returned directly.
      return BookingManager::instance().getBookingsJson();
    });

    // ── getActiveBookingCount ──────────────────────────────────────────────
    window.bind("getActiveBookingCount", [](const std::string& /*req*/) -> std::string {
      // BUG 3 FIX: unused parameter suppressed with /*req*/ to avoid -Wunused-parameter warnings
      // (consistent with getBookings lambda above)
      return nlohmann::json(BookingManager::instance().getActiveCount()).dump();
    });

    window.navigate(toFileUrl("web/index.html"));
    window.run();

  } catch (const std::exception& ex) {
    std::cerr << "Application error: " << ex.what() << '\n';
    return 1;
  }

  return 0;
}