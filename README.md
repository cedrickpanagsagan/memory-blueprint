# Memory Blueprint: Visualizing Allocation Strategies

An interactive, web-based educational simulator that
demonstrates and compares contiguous memory allocation
strategies in operating systems.

## Overview

Memory Blueprint provides a graphical environment for
exploring how different memory allocation algorithms
assign processes to available memory blocks.

The application combines traditional academic exercises
with illustrative gaming and productivity workloads,
allowing users to understand memory management concepts
through interactive simulations.

## Core Algorithms

| Algorithm | Description                                                                  |
| --------- | ---------------------------------------------------------------------------- |
| First Fit | Allocates a process to the first available block with sufficient space.      |
| Best Fit  | Allocates a process to the smallest available block that can accommodate it. |
| Worst Fit | Allocates a process to the largest available memory block.                   |

## Features

- Interactive memory allocation simulation
- Color-coded memory block visualization
- Application names and memory sizes inside allocation bars
- Dynamic memory utilization statistics
- Step-by-step process allocation
- Process allocation results table
- Side-by-side algorithm comparison
- Automatic memory unit conversion
- Support for KiB, MiB, and GiB
- Custom memory blocks and process requirements
- Custom application names
- Input validation and error handling
- Simulation reset functionality
- Responsive blueprint-themed dashboard
- Educational algorithm guide
- Automated algorithm testing

## Workload Scenarios

### Academic Exercise

Traditional memory allocation exercises using
numbered processes and predefined memory blocks.

### Gaming Workload

An illustrative 16 GiB memory environment featuring:

- Genshin Impact
- Valorant
- Discord
- Google Chrome

### Productivity Workload

An illustrative 8 GiB memory environment featuring:

- Google Chrome
- Visual Studio Code
- Discord
- Spotify

### Custom Workload

Allows users to define their own memory blocks,
process names, memory requirements, and memory units.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Visual Studio Code
- Live Server
- Git
- GitHub
- GitHub Desktop

## Project Structure

    memory-blueprint/
    |
    |-- index.html
    |-- style.css
    |-- script.js
    |-- algorithms.js
    |-- test.html
    |-- tests.js
    |-- favicon.svg
    |-- README.md

| File          | Purpose                                    |
| ------------- | ------------------------------------------ |
| index.html    | Main application structure                 |
| style.css     | Interface design and responsive styling    |
| script.js     | Application logic and interactive controls |
| algorithms.js | Core memory allocation algorithms          |
| test.html     | Dedicated algorithm testing page           |
| tests.js      | Automated test cases and verification      |
| favicon.svg   | Application browser icon                   |
| README.md     | Project documentation                      |

## Getting Started

### Requirements

- A modern web browser
- Visual Studio Code (recommended)
- Live Server extension (recommended)

### Running the Application

1. Download or clone the repository.
2. Open the project folder in Visual Studio Code.
3. Open index.html.
4. Right-click and select Open with Live Server.
5. The application will open in your web browser.

Alternatively, open index.html directly in a modern
web browser.

## How to Use

1. Select a workload scenario.
2. Choose the desired memory unit.
3. Configure memory blocks and process requirements.
4. Enter optional process or application names.
5. Select an allocation strategy.
6. Click Run Simulation for immediate results.
7. Use Next Step to evaluate processes individually.
8. Review the memory visualization and allocation table.
9. Click Compare All Algorithms to compare strategies.
10. Click Reset to clear simulation results.

## Automated Testing

The core algorithms were evaluated using eight
predefined test scenarios:

- Standard Allocation
- Exact Fit
- Insufficient Memory
- Memory Reuse
- Equal-Sized Blocks
- External Fragmentation
- Gaming Workload
- Productivity Workload

### Recorded Test Results

| Metric                | Result |
| --------------------- | ------ |
| Algorithms tested     | 3      |
| Test scenarios        | 8      |
| Total automated tests | 24     |
| Passed tests          | 24     |
| Failed tests          | 0      |
| Recorded success rate | 100%   |

To run the automated tests, open test.html using
Live Server and inspect the browser developer console.

The recorded success rate applies only to the
defined test cases.

## Scope and Limitations

Memory Blueprint is designed for educational purposes.

- It simulates contiguous memory allocation.
- It does not allocate or control actual system RAM.
- Application memory requirements are illustrative values.
- It does not measure live application memory consumption.
- It does not simulate the complete memory management
  architecture of modern operating systems.
- Algorithm performance depends on memory block sizes,
  process requirements, and allocation order.

No single allocation strategy is universally superior.

## Academic Information

- Subject: Principles of Operating Systems (POS)
- Project Type: Final Capstone Project
- Academic Year: 2026-2027

## Project Status

Core Development Completed.

Prepared for final testing, documentation,
presentation, and live demonstration.
