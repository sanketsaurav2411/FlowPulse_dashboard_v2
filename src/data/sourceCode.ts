// C and OpenMP Parallel Processing Source Code Artifact
// Stored at /content/drive/MyDrive/v1_BigFlow_NIDS_HPC/src/parallel_kernel.c

export const PARALLEL_KERNEL_C = `#include <stddef.h>
#include <math.h>
#include <stdint.h>

typedef struct {
    uint64_t rows;
    uint64_t nan_count;
    uint64_t posinf_count;
    uint64_t neginf_count;
    uint64_t finite_count;
    double sum;
    double min_value;
    double max_value;
} Summary;

static void init_summary(Summary *s) {
    s->rows = 0;
    s->nan_count = 0;
    s->posinf_count = 0;
    s->neginf_count = 0;
    s->finite_count = 0;
    s->sum = 0.0;
    s->min_value = INFINITY;
    s->max_value = -INFINITY;
}

static void add_value(Summary *s, double x) {
    s->rows++;
    if (isnan(x)) {
        s->nan_count++;
        return;
    }
    if (isinf(x)) {
        if (x > 0) s->posinf_count++;
        else s->neginf_count++;
        return;
    }
    s->finite_count++;
    s->sum += x;
    if (x < s->min_value) s->min_value = x;
    if (x > s->max_value) s->max_value = x;
}

void summary_serial(const double *x, size_t n, Summary *out) {
    init_summary(out);
    for (size_t i = 0; i < n; ++i) {
        add_value(out, x[i]);
    }
    if (out->finite_count == 0) {
        out->min_value = NAN;
        out->max_value = NAN;
    }
}

#ifdef _OPENMP
#include <omp.h>
void summary_openmp(const double *x, size_t n, int threads, Summary *out) {
    int nt = threads > 0 ? threads : omp_get_max_threads();
    uint64_t rows = 0, nan_count = 0, posinf_count = 0, neginf_count = 0, finite_count = 0;
    double sum = 0.0, min_value = INFINITY, max_value = -INFINITY;
    #pragma omp parallel num_threads(nt) reduction(+:rows,nan_count,posinf_count,neginf_count,finite_count,sum) reduction(min:min_value) reduction(max:max_value)
    {
        #pragma omp for schedule(static)
        for (size_t i = 0; i < n; ++i) {
            double v = x[i];
            rows++;
            if (isnan(v)) {
                nan_count++;
            } else if (isinf(v)) {
                if (v > 0) posinf_count++;
                else neginf_count++;
            } else {
                finite_count++;
                sum += v;
                if (v < min_value) min_value = v;
                if (v > max_value) max_value = v;
            }
        }
    }
    out->rows = rows;
    out->nan_count = nan_count;
    out->posinf_count = posinf_count;
    out->neginf_count = neginf_count;
    out->finite_count = finite_count;
    out->sum = sum;
    out->min_value = min_value;
    out->max_value = max_value;
    if (finite_count == 0) {
        out->min_value = NAN;
        out->max_value = NAN;
    }
}
#endif
`;

export const COMPILATION_FLAGS = {
  compiler: "gcc (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0",
  serialCommand: "gcc -O3 -std=c11 -fPIC -shared src/parallel_kernel.c -o results/environment/c_build/libsummary_serial.so -lm",
  openmpCommand: "gcc -O3 -std=c11 -fPIC -shared -fopenmp src/parallel_kernel.c -o results/environment/c_build/libsummary_openmp.so -lm",
  smokeTestCommand: "gcc -O2 -std=c11 -Wall -Wextra -pedantic -fopenmp results/environment/c_build/environment_openmp_smoke.c -o results/environment/c_build/environment_openmp_smoke"
};
