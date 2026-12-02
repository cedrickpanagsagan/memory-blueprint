// Memory Blueprint: Visualizing Allocation Strategies
// Application Logic and Simulation Controls

// ==============================
// 1. DOM Elements
// ==============================

const scenarioInput = document.getElementById("scenario");
const unitInput = document.getElementById("memory-unit");
const blocksInput = document.getElementById("memory-blocks");
const sizesInput = document.getElementById("process-sizes");
const namesInput = document.getElementById("process-names");
const algorithmInput = document.getElementById("algorithm");

const runButton = document.getElementById("run-button");
const stepButton = document.getElementById("step-button");
const resetButton = document.getElementById("reset-button");
const compareButton = document.getElementById("compare-button");

const totalMemoryDisplay = document.getElementById("total-memory");
const allocatedMemoryDisplay = document.getElementById("allocated-memory");
const availableMemoryDisplay = document.getElementById("available-memory");
const utilizationDisplay = document.getElementById("memory-utilization");

const memoryMap = document.getElementById("memory-map");
const allocationResults = document.getElementById("allocation-results");
const comparisonResults = document.getElementById("comparison-results");
const stepDisplay = document.getElementById("simulation-step");
const errorDisplay = document.getElementById("input-error");

// ==============================
// 2. Available Algorithms
// ==============================

const allocationAlgorithms = {
  firstFit: firstFit,
  bestFit: bestFit,
  worstFit: worstFit,
};

// Simulation State
let currentStep = 0;

// ==============================
// 3. Input Validation
// ==============================

function parseMemoryValues(input, label) {
  const values = input.split(",").map((value) => value.trim());

  if (
    values.some(
      (value) =>
        value === "" || !Number.isFinite(Number(value)) || Number(value) <= 0,
    )
  ) {
    throw new Error(
      label + " must contain positive numbers separated by commas.",
    );
  }

  return values.map(Number);
}

function getSimulationInputs() {
  const blocks = parseMemoryValues(blocksInput.value, "Memory blocks");

  const processes = parseMemoryValues(sizesInput.value, "Process sizes");

  const names = namesInput.value.trim()
    ? namesInput.value.split(",").map((name) => name.trim())
    : processes.map((_, index) => "Process " + (index + 1));

  if (names.length !== processes.length || names.some((name) => name === "")) {
    throw new Error("Provide one process name for each process size.");
  }

  return {
    blocks,
    processes,
    names,
    unit: unitInput.value,
  };
}

// ==============================
// 4. Memory Formatting
// ==============================

function formatMemory(value, unit) {
  return (
    value.toLocaleString("en-US", {
      maximumFractionDigits: 4,
    }) +
    " " +
    unit
  );
}

// ==============================
// 5. Memory Statistics
// ==============================

function updateStatistics(blocks, result, unit) {
  const total = blocks.reduce((sum, size) => sum + size, 0);

  const available = result.remainingMemory.reduce((sum, size) => sum + size, 0);

  const allocated = total - available;

  const utilization = total > 0 ? (allocated / total) * 100 : 0;

  totalMemoryDisplay.textContent = formatMemory(total, unit);

  allocatedMemoryDisplay.textContent = formatMemory(allocated, unit);

  availableMemoryDisplay.textContent = formatMemory(available, unit);

  utilizationDisplay.textContent = utilization.toFixed(2) + "%";
}

// ==============================
// 6. Allocation Results Table
// ==============================

function displayAllocationResults(result, names, unit) {
  allocationResults.replaceChildren();

  result.allocations.forEach((allocation, index) => {
    const row = document.createElement("tr");

    const values = [
      "P" + allocation.process,
      names[index],
      formatMemory(allocation.size, unit),
      allocation.block === null ? "Not assigned" : "Block " + allocation.block,
      allocation.status,
    ];

    values.forEach((value, columnIndex) => {
      const cell = document.createElement("td");

      cell.textContent = value;

      if (columnIndex === 4) {
        cell.style.color =
          allocation.status === "Allocated" ? "#2dd4bf" : "#f87171";
      }

      row.appendChild(cell);
    });

    allocationResults.appendChild(row);
  });
}

// ==============================
// Memory Block Visualization
// ==============================

const processColors = [
  "#3b82f6",
  "#0d9488",
  "#7c3aed",
  "#b45309",
  "#db2777",
  "#0369a1",
  "#be123c",
  "#15803d",
];

function getProcessColor(processID) {
  return processColors[(processID - 1) % processColors.length];
}

function displayMemoryMap(blocks, result, names, unit) {
  memoryMap.replaceChildren();

  blocks.forEach((blockSize, index) => {
    const blockNumber = index + 1;
    const remaining = result.remainingMemory[index];
    const used = blockSize - remaining;

    const utilization = (used / blockSize) * 100;

    const assignedProcesses = result.allocations.filter(
      (allocation) => allocation.block === blockNumber,
    );

    // Memory block container
    const block = document.createElement("div");
    block.className = "memory-block";

    // Block header
    const header = document.createElement("div");
    header.className = "memory-block-header";

    const title = document.createElement("strong");
    title.textContent = "BLOCK " + String(blockNumber).padStart(2, "0");

    const capacity = document.createElement("span");
    capacity.textContent = formatMemory(blockSize, unit);

    header.append(title, capacity);

    // Memory allocation bar
    const bar = document.createElement("div");
    bar.className = "memory-block-bar";

    // Allocated processes
    assignedProcesses.forEach((allocation) => {
      const segment = document.createElement("div");

      segment.className = "memory-segment allocated-segment";

      segment.style.width = (allocation.size / blockSize) * 100 + "%";

      segment.style.backgroundColor = getProcessColor(allocation.process);

      segment.title =
        "P" +
        allocation.process +
        " - " +
        names[allocation.process - 1] +
        " - " +
        formatMemory(allocation.size, unit);

      const processLabel = document.createElement("span");

      processLabel.textContent = "P" + allocation.process;

      segment.appendChild(processLabel);
      bar.appendChild(segment);
    });

    // Available memory segment
    if (remaining > 0) {
      const freeSegment = document.createElement("div");
      freeSegment.className = "memory-segment free-segment";

      freeSegment.style.width = (remaining / blockSize) * 100 + "%";

      freeSegment.textContent = "FREE";

      freeSegment.title = formatMemory(remaining, unit) + " available";

      bar.appendChild(freeSegment);
    }

    // Block information
    const details = document.createElement("div");
    details.className = "memory-block-details";

    const usedLabel = document.createElement("span");
    usedLabel.textContent = "Used: " + formatMemory(used, unit);

    const freeLabel = document.createElement("span");
    freeLabel.textContent = "Free: " + formatMemory(remaining, unit);

    const utilizationLabel = document.createElement("span");
    utilizationLabel.textContent = utilization.toFixed(1) + "% utilized";

    details.append(usedLabel, freeLabel, utilizationLabel);

    block.append(header, bar, details);
    memoryMap.appendChild(block);
  });

  // Process color legend
  const legend = document.createElement("div");
  legend.className = "memory-legend";

  result.allocations
    .filter((allocation) => allocation.block !== null)
    .forEach((allocation) => {
      const item = document.createElement("div");
      item.className = "legend-item";

      const color = document.createElement("span");
      color.className = "legend-color";
      color.style.backgroundColor = getProcessColor(allocation.process);

      const label = document.createElement("span");

      label.textContent =
        "P" +
        allocation.process +
        " - " +
        names[allocation.process - 1] +
        " (" +
        formatMemory(allocation.size, unit) +
        ")";

      item.append(color, label);
      legend.appendChild(item);
    });

  memoryMap.appendChild(legend);

  // Unallocated process notification
  const unallocated = result.allocations.filter(
    (allocation) => allocation.block === null,
  );

  if (unallocated.length > 0) {
    const warning = document.createElement("div");
    warning.className = "allocation-warning";

    warning.textContent =
      "Unallocated processes: " +
      unallocated
        .map(
          (allocation) =>
            "P" +
            allocation.process +
            " - " +
            names[allocation.process - 1] +
            " (" +
            formatMemory(allocation.size, unit) +
            ")",
        )
        .join(", ");

    memoryMap.appendChild(warning);
  }
}

// ==============================
// 7. Run Simulation
// ==============================

function runSimulation() {
  errorDisplay.textContent = "";

  try {
    const inputs = getSimulationInputs();

    const algorithm = allocationAlgorithms[algorithmInput.value];

    const result = algorithm(inputs.blocks, inputs.processes);

    updateStatistics(inputs.blocks, result, inputs.unit);

    displayAllocationResults(result, inputs.names, inputs.unit);

    stepDisplay.textContent =
      "Simulation complete - " +
      inputs.processes.length +
      " processes evaluated.";

    displayMemoryMap(inputs.blocks, result, inputs.names, inputs.unit);

    console.log("Simulation results:", result);
  } catch (error) {
    errorDisplay.textContent = error.message;
  }
}

// ==============================
// Step-by-Step Simulation
// ==============================

function nextStep() {
  errorDisplay.textContent = "";

  try {
    const inputs = getSimulationInputs();

    if (currentStep >= inputs.processes.length) {
      return;
    }

    const algorithm = allocationAlgorithms[algorithmInput.value];

    currentStep++;

    const partialProcesses = inputs.processes.slice(0, currentStep);

    const partialNames = inputs.names.slice(0, currentStep);

    const result = algorithm(inputs.blocks, partialProcesses);

    updateStatistics(inputs.blocks, result, inputs.unit);

    displayAllocationResults(result, partialNames, inputs.unit);

    displayMemoryMap(inputs.blocks, result, partialNames, inputs.unit);

    const latestAllocation = result.allocations[currentStep - 1];

    const processName = inputs.names[currentStep - 1];

    const allocationMessage =
      latestAllocation.block === null
        ? "could not be allocated."
        : "allocated to Block " + latestAllocation.block + ".";

    stepDisplay.textContent =
      "Step " +
      currentStep +
      " of " +
      inputs.processes.length +
      " - P" +
      currentStep +
      " (" +
      processName +
      ") " +
      allocationMessage;

    if (currentStep === inputs.processes.length) {
      stepButton.disabled = true;

      stepDisplay.textContent += " Simulation complete.";
    }

    console.log("Simulation Step " + currentStep, result);
  } catch (error) {
    errorDisplay.textContent = error.message;
  }
}

// ==============================
// 8. Reset Simulation
// ==============================

function resetSimulation() {
  currentStep = 0;
  stepButton.disabled = false;

  totalMemoryDisplay.textContent = "0";
  allocatedMemoryDisplay.textContent = "0";
  availableMemoryDisplay.textContent = "0";
  utilizationDisplay.textContent = "0%";

  errorDisplay.textContent = "";

  memoryMap.innerHTML = "<p>Run a simulation to display memory blocks.</p>";

  allocationResults.innerHTML =
    '<tr><td colspan="5">No simulation results yet.</td></tr>';

  comparisonResults.innerHTML = "<p>No comparison results yet.</p>";

  stepDisplay.textContent = "Step 0";
}

// ==============================
// 9. Event Listeners
// ==============================

runButton.addEventListener("click", runSimulation);
stepButton.addEventListener("click", nextStep);
resetButton.addEventListener("click", resetSimulation);

// Reset results when simulation inputs change
[blocksInput, sizesInput, namesInput].forEach((input) => {
  input.addEventListener("input", resetSimulation);
});

[algorithmInput, unitInput].forEach((input) => {
  input.addEventListener("change", resetSimulation);
});

// Features reserved for upcoming development
stepButton.disabled = false;
compareButton.disabled = true;
scenarioInput.disabled = true;
