# Performance baseline (5.0)

GitHub Actions run 50944728542, Chromium, local HTTP server, one sample per configuration.

| Edition | Viewport | Ready (ms) | JS heap (MB) | Initial tiles | Initial iframes |
|---|---|---:|---:|---:|---:|
| Embedded | 1440×900 | 405 | 31.2 | 30 | 5 |
| Embedded | 390×844 | 278 | 26.0 | 12 | 3 |
| Streaming | 1440×900 | 283 | 20.5 | 30 | 5 |
| Streaming | 390×844 | 356 | 18.2 | 12 | 3 |

All four configurations showed no horizontal overflow and one iframe in detail view. Heap values are approximate Chromium JavaScript heap readings, not total memory. The original resource transfer metric excludes the main document. Future reports record navigation transfer separately.

Regression guards: at most 100 gallery tiles and 16 iframes, no horizontal overflow beyond 1px, exactly one detail iframe. These are initial engineering budgets, not measured maximum capacities. No timing threshold is imposed until repeated measurements establish variability.
