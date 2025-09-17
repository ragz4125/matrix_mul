#include "dgemm_avx256.h"
#include "matrix_generator.h"
#include "performance_calculator.h"
#include <iostream>
#include <iomanip>
#include <vector>
#include <cmath>
#include <string>
#include <map>
#include <functional>


int main() {
  
        std::cout << "Running performance tests...\n";
        calc_speed_up();
    return 0;
}
