// File: performance_calculator.h
#pragma once
#include <cstdint>
#include <string>
#include <vector>

// Function pointer type for DGEMM
using dgemm_function = void (*)(const uint32_t n, const double* a, const double* b, double* c);

class Dgemm {
public:
    Dgemm(dgemm_function f, const std::string& name)
        : m_f(f), m_name(name), m_elapsed_time(0.0) {}

    dgemm_function m_f;
    const std::string m_name;
    double m_elapsed_time;
};

double call_dgemm(dgemm_function dgemm, uint32_t n = 32 * 20);
void calc_speed_up();