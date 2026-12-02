// Memory Blueprint: Visualizing Allocation Strategies
// Core Memory Allocation Algorithms

// First Fit Algorithm
function firstFit(memoryBlocks, processSizes) {
    const remainingMemory = [...memoryBlocks];
    const allocations = [];

    for (let i = 0; i < processSizes.length; i++) {
        let allocatedBlock = -1;

        for (let j = 0; j < remainingMemory.length; j++) {
            if (remainingMemory[j] >= processSizes[i]) {
                allocatedBlock = j;
                remainingMemory[j] -= processSizes[i];
                break;
            }
        }

        allocations.push({
            process: i + 1,
            size: processSizes[i],
            block: allocatedBlock === -1
                ? null
                : allocatedBlock + 1,
            status: allocatedBlock === -1
                ? "Unallocated"
                : "Allocated"
        });
    }

    return {
        allocations,
        remainingMemory
    };
}


// Best Fit Algorithm
function bestFit(memoryBlocks, processSizes) {
    const remainingMemory = [...memoryBlocks];
    const allocations = [];

    for (let i = 0; i < processSizes.length; i++) {
        let allocatedBlock = -1;

        for (let j = 0; j < remainingMemory.length; j++) {
            if (remainingMemory[j] >= processSizes[i]) {
                if (
                    allocatedBlock === -1 ||
                    remainingMemory[j] <
                    remainingMemory[allocatedBlock]
                ) {
                    allocatedBlock = j;
                }
            }
        }

        if (allocatedBlock !== -1) {
            remainingMemory[allocatedBlock] -= processSizes[i];
        }

        allocations.push({
            process: i + 1,
            size: processSizes[i],
            block: allocatedBlock === -1
                ? null
                : allocatedBlock + 1,
            status: allocatedBlock === -1
                ? "Unallocated"
                : "Allocated"
        });
    }

    return {
        allocations,
        remainingMemory
    };
}


// Worst Fit Algorithm
function worstFit(memoryBlocks, processSizes) {
    const remainingMemory = [...memoryBlocks];
    const allocations = [];

    for (let i = 0; i < processSizes.length; i++) {
        let allocatedBlock = -1;

        for (let j = 0; j < remainingMemory.length; j++) {
            if (remainingMemory[j] >= processSizes[i]) {
                if (
                    allocatedBlock === -1 ||
                    remainingMemory[j] >
                    remainingMemory[allocatedBlock]
                ) {
                    allocatedBlock = j;
                }
            }
        }

        if (allocatedBlock !== -1) {
            remainingMemory[allocatedBlock] -= processSizes[i];
        }

        allocations.push({
            process: i + 1,
            size: processSizes[i],
            block: allocatedBlock === -1
                ? null
                : allocatedBlock + 1,
            status: allocatedBlock === -1
                ? "Unallocated"
                : "Allocated"
        });
    }

    return {
        allocations,
        remainingMemory
    };
}
