#include "performance_calculator.h"
#include "matrix_generator.h"
#include "dgemm_avx256.h"
#include <iostream>
#include <iomanip>
#include <vector>
#include <chrono>
#include <cmath>
#include <malloc.h> // For _mm_malloc/_mm_free

double call_dgemm(dgemm_function dgemm, uint32_t n) {
    constexpr uint32_t warmup_trials = 3;
    constexpr uint32_t trial_no = 50; // More trials for stability
    std::vector<double> times(trial_no, 0.0);

    // Use aligned memory for SIMD
    double* a = static_cast<double*>(_mm_malloc(n * n * sizeof(double), 32));
    double* b = static_cast<double*>(_mm_malloc(n * n * sizeof(double), 32));
    double* c = static_cast<double*>(_mm_malloc(n * n * sizeof(double), 32));

    // Generate matrices once to avoid initialization overhead
    generate_random_matrix(n, a, 0.0, 1.0);
    generate_random_matrix(n, b, 0.0, 1.0);
    std::fill(c, c + n * n, 0.0);

    // Warm-up runs (not timed)
    for (uint32_t i = 0; i < warmup_trials; ++i) {
        dgemm(n, a, b, c);
        std::fill(c, c + n * n, 0.0); // Reset c
    }

    // Timed runs
    for (uint32_t i = 0; i < trial_no; ++i) {
        std::fill(c, c + n * n, 0.0); // Reset c
        auto t0 = std::chrono::high_resolution_clock::now();
        dgemm(n, a, b, c);
        auto t1 = std::chrono::high_resolution_clock::now();
        times[i] = std::chrono::duration<double, std::micro>(t1 - t0).count();
    }

    // Compute mean and standard deviation
    double mean = 0.0;
    for (double t : times) mean += t;
    mean /= trial_no;

    double variance = 0.0;
    for (double t : times) variance += (t - mean) * (t - mean);
    variance /= trial_no;
    double stddev = std::sqrt(variance);

    // Clean up
    _mm_free(a);
    _mm_free(b);
    _mm_free(c);

    // Return both mean and stddev through a struct
    struct TimingResult {
        double mean;
        double stddev;
    };
    return TimingResult{mean, stddev}.mean; // For backward compatibility
}

void calc_speed_up() {
    constexpr uint32_t n = 32 * 20; // 640
    std::vector<Dgemm> all_dgemm = {
        {dgemm_naive, "dgemm_naive"},
        {dgemm_avx256, "dgemm_avx256"}
        // Add future functions, e.g.:
        // {dgemm_basic, "dgemm_basic"},
        // {dgemm_basic_blocked, "dgemm_basic_blocked"},
        // {dgemm_avx512, "dgemm_avx512"},
        // {dgemm_unrolled, "dgemm_unrolled"},
        // {dgemm_blocked, "dgemm_blocked"}
    };

    // Optional: Verify correctness of each function
    double* a = static_cast<double*>(_mm_malloc(n * n * sizeof(double), 32));
    double* b = static_cast<double*>(_mm_malloc(n * n * sizeof(double), 32));
    double* c_ref = static_cast<double*>(_mm_malloc(n * n * sizeof(double), 32));
    double* c_test = static_cast<double*>(_mm_malloc(n * n * sizeof(double), 32));
    generate_random_matrix(n, a, 0.0, 1.0);
    generate_random_matrix(n, b, 0.0, 1.0);
    std::fill(c_ref, c_ref + n * n, 0.0);
    std::fill(c_test, c_test + n * n, 0.0);
    dgemm_naive(n, a, b, c_ref); // Reference result

    for (const auto& v : all_dgemm) {
        if (v.m_name != "dgemm_naive") {
            std::fill(c_test, c_test + n * n, 0.0);
            v.m_f(n, a, b, c_test);
            double max_diff = 0.0;
            for (uint32_t i = 0; i < n * n; ++i) {
                double diff = std::fabs(c_test[i] - c_ref[i]);
                if (diff > max_diff) max_diff = diff;
            }
            std::cout << v.m_name << " correctness: Max diff = " 
                      << std::scientific << max_diff 
                      << (max_diff < 1e-10 ? " (PASS)" : " (FAIL)") << "\n";
        }
    }
    _mm_free(a);
    _mm_free(b);
    _mm_free(c_ref);
    _mm_free(c_test);

    // Performance measurement
    std::cout << "\nPerformance results:\n";
    for (auto& v : all_dgemm) {
        auto result = call_dgemm(v.m_f, n);
        v.m_elapsed_time = result;
        std::cout << std::setw(20) << v.m_name << ":  "
                  << "elapsed-time=" << std::fixed << std::setprecision(2) 
                  << std::setw(10) << v.m_elapsed_time << " us";
        if (v.m_name != "dgemm_naive") {
            std::cout << "     speed-up=" << std::setw(10) << std::fixed 
                      << std::setprecision(2) 
                      << all_dgemm[0].m_elapsed_time / v.m_elapsed_time << "x";
        }
        std::cout << std::endl;
    }
}