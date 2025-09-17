#include <iostream>

// Function to perform matrix multiplication
double** matrixMultiply(double** A, double** B, int rowsA, int colsA, int colsB) {
    // Allocate memory for the result matrix
    double** result = new double*[rowsA];
    for (int i = 0; i < rowsA; i++) {
        result[i] = new double[colsB];
    }
    
    // Perform matrix multiplication
    for (int i = 0; i < rowsA; i++) {
        for (int j = 0; j < colsB; j++) {
            result[i][j] = 0;
            for (int k = 0; k < colsA; k++) {
                result[i][j] += A[i][k] * B[k][j];
            }
        }
    }
    
    return result;
}

// Function to create a matrix
double** createMatrix(int rows, int cols) {
    double** matrix = new double*[rows];
    for (int i = 0; i < rows; i++) {
        matrix[i] = new double[cols];
    }
    return matrix;
}

// Function to delete a matrix and free memory
void deleteMatrix(double** matrix, int rows) {
    for (int i = 0; i < rows; i++) {
        delete[] matrix[i];
    }
    delete[] matrix;
}

// Function to print a matrix
void printMatrix(double** matrix, int rows, int cols) {
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            std::cout << matrix[i][j] << " ";
        }
        std::cout << std::endl;
    }
}

// Function to initialize matrix with values
void initializeMatrix(double** matrix, int rows, int cols) {
    int counter = 1;
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            matrix[i][j] = counter++;
        }
    }
}

int main() {
    // Define matrix dimensions
    const int rowsA = 3;
    const int colsA = 2;
    const int rowsB = 2;
    const int colsB = 4;
    
    // Check if multiplication is possible
    if (colsA != rowsB) {
        std::cout << "Matrix multiplication not possible!" << std::endl;
        return 1;
    }
    
    // Create and initialize matrices
    double** A = createMatrix(rowsA, colsA);
    double** B = createMatrix(rowsB, colsB);
    
    initializeMatrix(A, rowsA, colsA);
    initializeMatrix(B, rowsB, colsB);
    
    // Print input matrices
    std::cout << "Matrix A (" << rowsA << "x" << colsA << "):" << std::endl;
    printMatrix(A, rowsA, colsA);
    
    std::cout << "\nMatrix B (" << rowsB << "x" << colsB << "):" << std::endl;
    printMatrix(B, rowsB, colsB);
    
    // Perform matrix multiplication
    double** C = matrixMultiply(A, B, rowsA, colsA, colsB);
    
    // Print result
    std::cout << "\nResult Matrix C (" << rowsA << "x" << colsB << "):" << std::endl;
    printMatrix(C, rowsA, colsB);
    
    // Free memory
    deleteMatrix(A, rowsA);
    deleteMatrix(B, rowsB);
    deleteMatrix(C, rowsA);
    
    return 0;
}