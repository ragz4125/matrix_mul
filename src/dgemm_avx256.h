// File: dgemm_avx256.h
#pragma once
#include <cstdint>

void dgemm_avx256(const uint32_t n, const double* A, const double* B, double* C);
void dgemm_naive(const uint32_t n, const double* A, const double* B, double* C);  // For verification