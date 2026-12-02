// Memory Blueprint
// Advanced Memory Allocation Testing

const testCases = [
    {
        id: "TC01",
        name: "Standard Allocation",
        blocks: [100, 500, 200, 300, 600],
        processes: [212, 417, 112, 426],
        expected: {
            firstFit: {
                blocks: [2, 5, 2, null],
                remaining: [100, 176, 200, 300, 183]
            },
            bestFit: {
                blocks: [4, 2, 3, 5],
                remaining: [100, 83, 88, 88, 174]
            },
            worstFit: {
                blocks: [5, 2, 5, null],
                remaining: [100, 83, 200, 300, 276]
            }
        }
    },
    {
        id: "TC02",
        name: "Exact Fit",
        blocks: [100, 200, 300],
        processes: [100, 200, 300],
        expected: {
            firstFit: {
                blocks: [1, 2, 3],
                remaining: [0, 0, 0]
            },
            bestFit: {
                blocks: [1, 2, 3],
                remaining: [0, 0, 0]
            },
            worstFit: {
                blocks: [3, 2, null],
                remaining: [100, 0, 200]
            }
        }
    },
    {
        id: "TC03",
        name: "Insufficient Memory",
        blocks: [100, 200],
        processes: [500],
        expected: {
            firstFit: {
                blocks: [null],
                remaining: [100, 200]
            },
            bestFit: {
                blocks: [null],
                remaining: [100, 200]
            },
            worstFit: {
                blocks: [null],
                remaining: [100, 200]
            }
        }
    },
    {
        id: "TC04",
        name: "Memory Reuse",
        blocks: [500],
        processes: [100, 200, 150],
        expected: {
            firstFit: {
                blocks: [1, 1, 1],
                remaining: [50]
            },
            bestFit: {
                blocks: [1, 1, 1],
                remaining: [50]
            },
            worstFit: {
                blocks: [1, 1, 1],
                remaining: [50]
            }
        }
    },
    {
        id: "TC05",
        name: "Equal-Sized Blocks",
        blocks: [300, 300, 300],
        processes: [200, 200],
        expected: {
            firstFit: {
                blocks: [1, 2],
                remaining: [100, 100, 300]
            },
            bestFit: {
                blocks: [1, 2],
                remaining: [100, 100, 300]
            },
            worstFit: {
                blocks: [1, 2],
                remaining: [100, 100, 300]
            }
        }
    },
    {
        id: "TC06",
        name: "External Fragmentation",
        blocks: [100, 200, 300],
        processes: [400],
        expected: {
            firstFit: {
                blocks: [null],
                remaining: [100, 200, 300]
            },
            bestFit: {
                blocks: [null],
                remaining: [100, 200, 300]
            },
            worstFit: {
                blocks: [null],
                remaining: [100, 200, 300]
            }
        }
    },
    {
        id: "TC07",
        name: "Gaming Workload",
        blocks: [2048, 8192, 4096, 2048],
        processes: [6144, 3072, 512, 2048],
        expected: {
            firstFit: {
                blocks: [2, 3, 1, 2],
                remaining: [1536, 0, 1024, 2048]
            },
            bestFit: {
                blocks: [2, 3, 3, 1],
                remaining: [0, 2048, 512, 2048]
            },
            worstFit: {
                blocks: [2, 3, 1, 2],
                remaining: [1536, 0, 1024, 2048]
            }
        }
    },
    {
        id: "TC08",
        name: "Productivity Workload",
        blocks: [1024, 4096, 2048, 1024],
        processes: [2048, 768, 512, 256],
        expected: {
            firstFit: {
                blocks: [2, 1, 2, 1],
                remaining: [0, 1536, 2048, 1024]
            },
            bestFit: {
                blocks: [3, 1, 4, 1],
                remaining: [0, 4096, 0, 512]
            },
            worstFit: {
                blocks: [2, 2, 3, 3],
                remaining: [1024, 1280, 1280, 1024]
            }
        }
    }
];

// Available algorithms
const algorithms = {
    firstFit: firstFit,
    bestFit: bestFit,
    worstFit: worstFit
};

const testResults = [];

// Compare actual results against expected results
for (const testCase of testCases) {
    for (const [name, algorithm] of Object.entries(algorithms)) {

        const result = algorithm(
            testCase.blocks,
            testCase.processes
        );

        const actualBlocks = result.allocations.map(
            allocation => allocation.block
        );

        const expected = testCase.expected[name];

        const allocationPassed =
            JSON.stringify(actualBlocks) ===
            JSON.stringify(expected.blocks);

        const remainingPassed =
            JSON.stringify(result.remainingMemory) ===
            JSON.stringify(expected.remaining);

        const passed = allocationPassed && remainingPassed;

        testResults.push({
            testID: testCase.id,
            scenario: testCase.name,
            algorithm: name,
            allocation: allocationPassed ? "PASS" : "FAIL",
            remaining: remainingPassed ? "PASS" : "FAIL",
            result: passed ? "PASS" : "FAIL"
        });

        if (!passed) {
            console.error("Failed test:", testCase.id, name, {
                expected: expected,
                actualBlocks: actualBlocks,
                actualRemaining: result.remainingMemory
            });
        }
    }
}

// Calculate final testing statistics
const passedTests = testResults.filter(
    test => test.result === "PASS"
).length;

const failedTests = testResults.length - passedTests;

// Display automated testing results
console.log("===== ADVANCED ALGORITHM TESTING =====");
console.table(testResults);

console.log("Total Tests:", testResults.length);
console.log("Passed Tests:", passedTests);
console.log("Failed Tests:", failedTests);
console.log(
    "Success Rate:",
    ((passedTests / testResults.length) * 100).toFixed(2) + "%"
);
