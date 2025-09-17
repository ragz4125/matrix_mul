cmake_minimum_required(VERSION 3.10)
project(DGEMM_AVX256 LANGUAGES CXX)

# Set C++ standard (using C++11 as required by codebase)
set(CMAKE_CXX_STANDARD 11)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# Function to set compiler flags based on architecture
function(set_simd_flags target)
    if(MSVC)
        target_compile_options(${target} PRIVATE
            /arch:AVX2        # Enable AVX2 instructions
            /fp:fast         # Fast floating-point model
            /GL             # Whole program optimization
            /O2             # Maximum optimization
            /Oi             # Enable intrinsic functions
            /Ot             # Favor fast code
            /Oy             # Omit frame pointer
            /W4             # Warning level 4
        )
    else()
        target_compile_options(${target} PRIVATE
            -mavx2          # Enable AVX2 instructions
            -mfma          # Enable FMA instructions
            -O3            # Maximum optimization
            -ffast-math    # Fast floating-point operations
            -Wall 
            -Wextra 
            -Wpedantic
        )
    endif()
endfunction()

# Source files
set(SOURCES
    src/main.cpp
    src/dgemm_avx256.cpp
    src/matrix_generator.cpp
    src/performance_calculator.cpp
)

# Header files (explicitly listed for IDE support)
set(HEADERS
    src/dgemm_avx256.h
    src/matrix_generator.h
    src/performance_calculator.h
)

# Add executable
add_executable(dgemm_exe ${SOURCES} ${HEADERS})

# Set include directories
target_include_directories(dgemm_exe PRIVATE 
    ${CMAKE_CURRENT_SOURCE_DIR}/src
)

# Apply SIMD and optimization flags
set_simd_flags(dgemm_exe)

# Enable Link Time Optimization if supported
include(CheckIPOSupported)
check_ipo_supported(RESULT IPO_SUPPORTED)
if(IPO_SUPPORTED)
    set_target_properties(dgemm_exe PROPERTIES 
        INTERPROCEDURAL_OPTIMIZATION_RELEASE TRUE
    )
endif()

# Add compile definitions for different build types
target_compile_definitions(dgemm_exe PRIVATE
    $<$<CONFIG:Debug>:_DEBUG>
    $<$<CONFIG:Release>:NDEBUG>
)

# Set output directories
set_target_properties(dgemm_exe PROPERTIES
    RUNTIME_OUTPUT_DIRECTORY_DEBUG "${CMAKE_BINARY_DIR}/bin/Debug"
    RUNTIME_OUTPUT_DIRECTORY_RELEASE "${CMAKE_BINARY_DIR}/bin/Release"
)