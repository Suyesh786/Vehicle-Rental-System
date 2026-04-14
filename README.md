# VehicleRentalSystem

A desktop GUI application built with:

- C++17 backend
- `webview` (`webview.h`) bridge for C++ ↔ JavaScript communication
- HTML/CSS/JavaScript frontend with a modern glass dark UI

## Project Structure

```text
VehicleRentalSystem/
├── main.cpp
├── vehicle.h
├── vehicle.cpp
├── web/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

## Features

- OOP backend with `Vehicle` base class and `Car`/`Bike` derived classes.
- Formula support:
  - Car: `rentPerDay * days + 200`
  - Bike: `rentPerDay * days`
- JavaScript calls bound C++ function:
  - `calculateRent(vehicleType, rentPerDay, days)`
- Modern glass UI with:
  - Dark gradient background
  - Animated vehicle type switch
  - Custom animated dropdown
  - Input focus glow
  - Magnetic hover button animation
  - Fade-in result display
  - Cursor-reactive card highlight

## Build Requirements

- C++17 compiler (`g++`, `clang++`, or MSVC)
- `webview.h` and matching webview library/runtime dependencies

## Build & Run

### macOS (Clang)

```bash
cd /Users/suyesh/Desktop/VehicleRentalSystem
clang++ -std=c++17 main.cpp vehicle.cpp -o VehicleRentalSystemApp -framework WebKit
./VehicleRentalSystemApp
```

### Linux (GCC/Clang)

Install WebKitGTK and required system dependencies, then:

```bash
cd /Users/suyesh/Desktop/VehicleRentalSystem
g++ -std=c++17 main.cpp vehicle.cpp -o VehicleRentalSystemApp $(pkg-config --cflags --libs gtk+-3.0 webkit2gtk-4.0)
./VehicleRentalSystemApp
```

### Windows (MSVC)

Compile `main.cpp` and `vehicle.cpp` with C++17 enabled, include `webview.h`, and link required `WebView2Loader` / system libraries according to your webview setup.

## Notes

- The window opens at `900 x 600` with fixed size.
- Run the executable from the project root so `web/index.html` can be loaded correctly.
