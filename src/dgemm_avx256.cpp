#include "dgemm_avx256.h"
#include <immintrin.h>
#include <cassert>

void dgemm_avx256(const uint32_t n, const double *A, const double *B, double *C)
{
    assert(A != NULL && B != NULL && C != NULL && n > 0);

    // Main computation loop (ikj order for better cache utilization)
    for (uint32_t i = 0; i < n; i++)
    {
        for (uint32_t k = 0; k < n; k++)
        {
            // Broadcast current A element to all lanes
            double r = A[i * n + k];
            __m256d a_vec = _mm256_set1_pd(r);
            uint32_t j = 0;
            if (k == 0)
            {
                for (; j <= n - 4; j += 4)
                {
                    __m256d b_vec = _mm256_loadu_pd(&B[k * n + j]);
                    __m256d c_vec = _mm256_mul_pd(a_vec, b_vec);
                    _mm256_storeu_pd(&C[i * n + j], c_vec);
                }
                for (; j < n; j++)
                {
                    C[i * n + j] += r * B[k * n + j];
                }
            }
            else
            {
                // Process 4 columns at a time
                for (; j <= n - 4; j += 4)
                {
                    // Load current results
                    __m256d c_vec = _mm256_loadu_pd(&C[i * n + j]);
                    // Load 4 elements from B
                    __m256d b_vec = _mm256_loadu_pd(&B[k * n + j]);
                    // Multiply and add
                    c_vec = _mm256_fmadd_pd(a_vec, b_vec, c_vec);
                    // Store back
                    _mm256_storeu_pd(&C[i * n + j], c_vec);
                }

                // Handle remaining columns
                for (; j < n; j++)
                {
                    C[i * n + j] += r * B[k * n + j];
                }
            }
        }
    }
}

// Naive scalar DGEMM for verification
void dgemm_naive(const uint32_t n, const double *A, const double *B, double *C)
{
    for (uint32_t i = 0; i < n; ++i)
    {
        for (uint32_t k = 0; k < n; ++k)
        {
            double r = A[i * n + k];
            for (uint32_t j = 0; j < n; ++j)
            {
                if (k == 0)
                    C[i * n + j] = 0.0;           // Initialize C[i][j] on first k
                C[i * n + j] += r * B[k * n + j]; // Correct: A[i][k] * B[k][j]
            }
        }
    }
}