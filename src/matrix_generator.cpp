// File: matrix_generator.cpp
#include "matrix_generator.h"
#include <random>
#include <chrono>

void generate_random_matrix(uint32_t n, double* matrix, double min_val, double max_val) {
    // Seed with current time
    std::mt19937_64 rng(static_cast<uint64_t>(std::chrono::steady_clock::now().time_since_epoch().count()));
    std::uniform_real_distribution<double> dist(min_val, max_val);

    for (uint32_t i = 0; i < n * n; ++i) {
        matrix[i] = dist(rng);
    }
}