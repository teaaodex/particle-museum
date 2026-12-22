# Parameter audit interpretation

Initial run: https://github.com/teaaodex/particle-museum/actions/runs/51044671696
Shard 301: 100 works, 500 parameters, 335 visible changes, 165 inconclusive.
Do not treat a successful job as proof all controls work. Exact screenshot hashes are sensitive to timing and rendering nondeterminism. Inconclusive cases require repeated baseline and changed samples, and no-visible-change cases require source inspection and targeted tests. Visible change does not prove the intended semantic effect.
No work should be removed or simplified solely to pass this audit.
