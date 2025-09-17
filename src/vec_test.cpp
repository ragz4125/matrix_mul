#include <iostream>
#include <immintrin.h>  // AVX intrinsics
#include <cmath>

// Function to create aligned memory for AVX
double** createAlignedMatrix(int rows, int cols) {
    const int alignment = 32; // 32 bytes for AVX (256 bits)
    double** matrix = new double*[rows];
    for (int i = 0; i < rows; i++) {
        matrix[i] = static_cast<double*>(_mm_malloc(cols * sizeof(double), alignment));
    }
    return matrix;
}

// Function to create flattened aligned array
double* createFlattenedAlignedArray(int size) {
    const int alignment = 32;
    return static_cast<double*>(_mm_malloc(size * sizeof(double), alignment));
}

// Function to free aligned memory
void deleteAlignedMatrix(double** matrix, int rows) {
    for (int i = 0; i < rows; i++) {
        _mm_free(matrix[i]);
    }
    delete[] matrix;
}

// Function to free flattened array
void deleteFlattenedArray(double* array) {
    _mm_free(array);
}

// Convert 2D matrix to flattened array
double* matrixToFlattened(double** matrix, int rows, int cols) {
    double* flat = createFlattenedAlignedArray(rows * cols);
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            flat[i * cols + j] = matrix[i][j];
        }
    }
    return flat;
}

// Convert flattened array back to 2D matrix
double** flattenedToMatrix(double* flat, int rows, int cols) {
    double** matrix = createAlignedMatrix(rows, cols);
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            matrix[i][j] = flat[i * cols + j];
        }
    }
    return matrix;
}

// AVX vectorized matrix multiplication - i-j-k order (traditional)
double** matrixMultiplyAVX_ijk(double** A, double** B, int rowsA, int colsA, int colsB) {
    double** result = createAlignedMatrix(rowsA, colsB);
    
    for (int i = 0; i < rowsA; i++) {
        for (int j = 0; j < colsB; j++) {
            // Initialize result element
            result[i][j] = 0.0;
            
            // Vectorized inner product
            int k = 0;
            __m256d sum_vec = _mm256_setzero_pd();
            
            // Process 4 elements at a time (AVX can handle 4 doubles)
            for (; k <= colsA - 4; k += 4) {
                __m256d a_vec = _mm256_load_pd(&A[i][k]);
                __m256d b_vec = _mm256_set_pd(B[k+3][j], B[k+2][j], B[k+1][j], B[k][j]);
                sum_vec = _mm256_fmadd_pd(a_vec, b_vec, sum_vec);
            }
            
            // Horizontal sum of the vector
            double temp[4];
            _mm256_store_pd(temp, sum_vec);
            double sum = temp[0] + temp[1] + temp[2] + temp[3];
            
            // Process remaining elements
            for (; k < colsA; k++) {
                sum += A[i][k] * B[k][j];
            }
            
            result[i][j] = sum;
        }
    }
    
    return result;
}

// AVX vectorized matrix multiplication - i-k-j order (cache-friendly)
double** matrixMultiplyAVX_ikj(double** A, double** B, int rowsA, int colsA, int colsB) {
    double** result = createAlignedMatrix(rowsA, colsB);
    
    for (int i = 0; i < rowsA; i++) {
        // Initialize result row only when we start processing it
        for (int j = 0; j < colsB; j++) {
            result[i][j] = 0.0;
        }
        
        for (int k = 0; k < colsA; k++) {
            double a_val = A[i][k];
            __m256d a_vec = _mm256_set1_pd(a_val);
            
            int j = 0;
            // Process 4 columns at a time
            for (; j <= colsB - 4; j += 4) {
                __m256d b_vec = _mm256_load_pd(&B[k][j]);
                __m256d result_vec = _mm256_load_pd(&result[i][j]);
                result_vec = _mm256_fmadd_pd(a_vec, b_vec, result_vec);
                _mm256_store_pd(&result[i][j], result_vec);
            }
            
            // Process remaining columns
            for (; j < colsB; j++) {
                result[i][j] += a_val * B[k][j];
            }
        }
    }
    
    return result;
}

// AVX vectorized matrix multiplication using gather/scatter
double** matrixMultiplyAVX_gather(double** A, double** B, int rowsA, int colsA, int colsB) {
    // Convert input matrices to flattened arrays
    double* A_flat = matrixToFlattened(A, rowsA, colsA);
    double* B_flat = matrixToFlattened(B, colsA, colsB);
    double* C_flat = createFlattenedAlignedArray(rowsA * colsB);
    
    // Initialize result array
    for (int i = 0; i < rowsA * colsB; i++) {
        C_flat[i] = 0.0;
    }
    
    // Gather/scatter matrix multiplication
    uint32_t n = colsA; // Assuming square matrices for simplicity
    for (uint32_t i = 0; i < n; i += 4) {
        for (uint32_t j = 0; j < n; j++) {
            __m256d c0 = _mm256_setzero_pd();
            for (uint32_t k = 0; k < n; k++) {
                __m256i indices = _mm256_set_epi64x((i+3)*n + k, (i+2)*n + k, (i+1)*n + k, i*n + k);
                __m256d a_vec = _mm256_i64gather_pd(A_flat, indices, 8);
                __m256d b_vec = _mm256_broadcast_sd(B_flat + k * n + j);
                c0 = _mm256_fmadd_pd(a_vec, b_vec, c0);
            }
            __m256i c_indices = _mm256_set_epi64x((i+3)*n + j, (i+2)*n + j, (i+1)*n + j, i*n + j);
            _mm256_i64scatter_pd(C_flat, c_indices, c0, 8);
        }
    }
    
    // Convert result back to 2D matrix
    double** result = flattenedToMatrix(C_flat, rowsA, colsB);
    
    // Cleanup
    deleteFlattenedArray(A_flat);
    deleteFlattenedArray(B_flat);
    deleteFlattenedArray(C_flat);
    
    return result;
}

// Test function
int main() {
    const int rowsA = 4;
    const int colsA = 4;
    const int rowsB = 4;
    const int colsB = 4;
    
    // Create and initialize matrices
    double** A = createAlignedMatrix(rowsA, colsA);
    double** B = createAlignedMatrix(rowsB, colsB);
    
    // Initialize with test values
    double counter = 1.0;
    for (int i = 0; i < rowsA; i++) {
        for (int j = 0; j < colsA; j++) {
            A[i][j] = counter++;
        }
    }
    
    counter = 1.0;
    for (int i = 0; i < rowsB; i++) {
        for (int j = 0; j < colsB; j++) {
            B[i][j] = counter++;
        }
    }
    
    // Test i-j-k implementation
    std::cout << "AVX i-j-k order:" << std::endl;
    double** result_ijk = matrixMultiplyAVX_ijk(A, B, rowsA, colsA, colsB);
    for (int i = 0; i < rowsA; i++) {
        for (int j = 0; j < colsB; j++) {
            std::cout << result_ijk[i][j] << " ";
        }
        std::cout << std::endl;
    }
    
    // Test i-k-j implementation
    std::cout << "\nAVX i-k-j order:" << std::endl;
    double** result_ikj = matrixMultiplyAVX_ikj(A, B, rowsA, colsA, colsB);
    for (int i = 0; i < rowsA; i++) {
        for (int j = 0; j < colsB; j++) {
            std::cout << result_ikj[i][j] << " ";
        }
        std::cout << std::endl;
    }
    
    // Test gather/scatter implementation
    std::cout << "\nAVX gather/scatter order:" << std::endl;
    double** result_gather = matrixMultiplyAVX_gather(A, B, rowsA, colsA, colsB);
    for (int i = 0; i < rowsA; i++) {
        for (int j = 0; j < colsB; j++) {
            std::cout << result_gather[i][j] << " ";
        }
        std::cout << std::endl;
    }
    
    // Cleanup
    deleteAlignedMatrix(A, rowsA);
    deleteAlignedMatrix(B, rowsB);
    deleteAlignedMatrix(result_ijk, rowsA);
    deleteAlignedMatrix(result_ikj, rowsA);
    deleteAlignedMatrix(result_gather, rowsA);
    
    return 0;
}