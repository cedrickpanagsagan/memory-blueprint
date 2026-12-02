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

// Memory Unit Conversion
let previousUnit = unitInput.value;

const unitFactors = {
  KiB: 1024,
  MiB: 1048576,
  GiB: 1073741824,
};

// ==============================
// Workload Scenario Presets
// ==============================

const workloadPresets = {
  academic: {
    unit: "KiB",
    blocks: [100, 500, 200, 300, 600],
    processes: [212, 417, 112, 426],
    names: ["Process 1", "Process 2", "Process 3", "Process 4"],
  },

  gaming: {
    unit: "MiB",
    blocks: [2048, 8192, 4096, 2048],
    processes: [6144, 3072, 512, 2048],
    names: ["Genshin Impact", "Valorant", "Discord", "Google Chrome"],
  },

  productivity: {
    unit: "MiB",
    blocks: [1024, 4096, 2048, 1024],
    processes: [2048, 768, 512, 256],
    names: ["Google Chrome", "Visual Studio Code", "Discord", "Spotify"],
  },
};

function loadWorkloadPreset() {
  const selectedScenario = scenarioInput.value;

  resetSimulation();

  // Preserve current inputs in Custom mode
  if (selectedScenario === "custom") {
    return;
  }

  const preset = workloadPresets[selectedScenario];

  if (!preset) {
    return;
  }

  unitInput.value = preset.unit;
  previousUnit = preset.unit;

  blocksInput.value = preset.blocks.join(", ");

  sizesInput.value = preset.processes.join(", ");

  namesInput.value = preset.names.join(", ");
}

// ==============================
// Automatic Memory Unit Conversion
// ==============================

function convertMemoryUnit() {
  const newUnit = unitInput.value;

  if (newUnit === previousUnit) {
    return;
  }

  try {
    const blocks = parseMemoryValues(
      blocksInput.value,
      "Memory blocks",
      previousUnit,
    );

    const processes = parseMemoryValues(
      sizesInput.value,
      "Process sizes",
      previousUnit,
    );

    const conversionFactor = unitFactors[previousUnit] / unitFactors[newUnit];

    const convertedBlocks = blocks.map((value) => value * conversionFactor);

    const convertedProcesses = processes.map(
      (value) => value * conversionFactor,
    );

    const convertedValues = [...convertedBlocks, ...convertedProcesses];

    if (
      convertedValues.some((value) => !Number.isFinite(value) || value <= 0)
    ) {
      throw new Error("Memory values are outside the supported range.");
    }

    blocksInput.value = convertedBlocks.join(", ");

    sizesInput.value = convertedProcesses.join(", ");

    previousUnit = newUnit;

    resetSimulation();
  } catch (error) {
    unitInput.value = previousUnit;
    errorDisplay.textContent = error.message;
  }
}

// ==============================
// 3. Input Validation
// ==============================

function parseMemoryValues(input, label, unit = unitInput.value) {
  const values = input.split(",").map((value) => value.trim());

  if (values.length > 100) {
    throw new Error(label + " cannot contain more than 100 entries.");
  }

  const numbers = values.map((value) => {
    const validFormat = /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;

    const number = Number(value);

    if (!validFormat.test(value) || !Number.isFinite(number) || number <= 0) {
      throw new Error(
        label + " must contain positive numbers separated by commas.",
      );
    }

    const bytes = number * unitFactors[unit];

    if (!Number.isSafeInteger(bytes) || bytes <= 0) {
      throw new Error(
        label +
          " must represent positive whole bytes within the supported range.",
      );
    }

    return number;
  });

  const totalBytes = numbers.reduce(
    (sum, number) => sum + number * unitFactors[unit],
    0,
  );

  if (!Number.isSafeInteger(totalBytes)) {
    throw new Error(label + " exceeds the supported memory capacity.");
  }

  return numbers;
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
      maximumFractionDigits: 12,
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

      processLabel.className = "segment-name";

      processLabel.textContent = names[allocation.process - 1];

      const memoryLabel = document.createElement("span");

      memoryLabel.className = "segment-size";

      memoryLabel.textContent = formatMemory(allocation.size, unit);

      segment.append(processLabel, memoryLabel);
      bar.appendChild(segment);
    });

    // Available memory segment
    if (remaining > 0) {
      const freeSegment = document.createElement("div");
      freeSegment.className = "memory-segment free-segment";

      freeSegment.style.width = (remaining / blockSize) * 100 + "%";

      const freeLabel = document.createElement("span");
      freeLabel.className = "segment-name";
      freeLabel.textContent = "FREE";

      const freeSize = document.createElement("span");
      freeSize.className = "segment-size";
      freeSize.textContent = formatMemory(remaining, unit);

      freeSegment.append(freeLabel, freeSize);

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
// Algorithm Comparison Dashboard
// ==============================

function compareAlgorithms() {
  errorDisplay.textContent = "";

  try {
    const inputs = getSimulationInputs();

    const totalMemory = inputs.blocks.reduce((sum, size) => sum + size, 0);

    const strategies = [
      {
        name: "First Fit",
        algorithm: firstFit,
        color: "#3b82f6",
      },
      {
        name: "Best Fit",
        algorithm: bestFit,
        color: "#2dd4bf",
      },
      {
        name: "Worst Fit",
        algorithm: worstFit,
        color: "#a78bfa",
      },
    ];

    const comparisons = strategies.map((strategy) => {
      const result = strategy.algorithm(inputs.blocks, inputs.processes);

      const available = result.remainingMemory.reduce(
        (sum, size) => sum + size,
        0,
      );

      const allocated = totalMemory - available;

      const allocatedProcesses = result.allocations.filter(
        (allocation) => allocation.block !== null,
      ).length;

      return {
        name: strategy.name,
        color: strategy.color,
        allocated,
        available,
        utilization: (allocated / totalMemory) * 100,
        allocatedProcesses,
        unallocatedProcesses: inputs.processes.length - allocatedProcesses,
      };
    });

    comparisonResults.replaceChildren();

    const grid = document.createElement("div");
    grid.className = "comparison-grid";

    comparisons.forEach((item) => {
      const card = document.createElement("article");
      card.className = "comparison-card";

      card.style.borderTopColor = item.color;

      card.innerHTML = `
                <h3>${item.name}</h3>

                <div class="comparison-percentage"
                    style="color: ${item.color}">
                    ${item.utilization.toFixed(2)}%
                </div>

                <div class="comparison-bar">
                    <div class="comparison-fill"
                        style="
                            width: ${item.utilization}%;
                            background: ${item.color};
                        ">
                    </div>
                </div>

                <div class="comparison-stat">
                    <span>Allocated Memory</span>
                    <strong>
                        ${formatMemory(item.allocated, inputs.unit)}
                    </strong>
                </div>

                <div class="comparison-stat">
                    <span>Available Memory</span>
                    <strong>
                        ${formatMemory(item.available, inputs.unit)}
                    </strong>
                </div>

                <div class="comparison-stat">
                    <span>Allocated Processes</span>
                    <strong>
                        ${item.allocatedProcesses}/${inputs.processes.length}
                    </strong>
                </div>

                <div class="comparison-stat">
                    <span>Unallocated Processes</span>
                    <strong>
                        ${item.unallocatedProcesses}
                    </strong>
                </div>
            `;

      grid.appendChild(card);
    });

    comparisonResults.appendChild(grid);

    // Identify highest memory utilization
    const highestUtilization = Math.max(
      ...comparisons.map((item) => item.utilization),
    );

    const leaders = comparisons.filter(
      (item) => Math.abs(item.utilization - highestUtilization) < 0.000001,
    );

    const summary = document.createElement("div");
    summary.className = "comparison-summary";

    const heading = document.createElement("h3");

    heading.textContent = "Highest Memory Utilization";

    const description = document.createElement("p");

    description.textContent =
      leaders.map((item) => item.name).join(" and ") +
      " achieved " +
      highestUtilization.toFixed(2) +
      "% memory utilization for this workload.";

    const note = document.createElement("p");

    note.className = "comparison-note";

    note.textContent =
      "Algorithm performance depends on memory block sizes, " +
      "process requirements, and allocation order. " +
      "No single strategy is always superior.";

    summary.append(heading, description, note);

    comparisonResults.appendChild(summary);

    console.table(comparisons);
  } catch (error) {
    errorDisplay.textContent = error.message;
  }
}

// ==============================
// 9. Event Listeners
// ==============================

runButton.addEventListener("click", runSimulation);
stepButton.addEventListener("click", nextStep);
resetButton.addEventListener("click", resetSimulation);

// Workload scenario selection
scenarioInput.addEventListener("change", loadWorkloadPreset);

// Reset results when workload inputs change
[blocksInput, sizesInput, namesInput].forEach((input) => {
  input.addEventListener("input", () => {
    scenarioInput.value = "custom";
    resetSimulation();
  });
});

// Reset results when allocation strategy changes
algorithmInput.addEventListener("change", resetSimulation);

// Automatic memory unit conversion
unitInput.addEventListener("change", convertMemoryUnit);

// Enable implemented features
stepButton.disabled = false;
scenarioInput.disabled = false;

// Enable algorithm comparison
compareButton.disabled = false;

compareButton.addEventListener("click", compareAlgorithms);

// Load initial academic workload
loadWorkloadPreset();
