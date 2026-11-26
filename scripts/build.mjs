// Builds every template and renders page 1 of its PDF to <template>/thumbnail.png.
//
//   node scripts/build.mjs [templates folder]
//
// Tools come from the environment: TEX_BIN (folder with pdflatex and bibtex; else PATH), TYPST (the typst binary; else
// `typst`), PYTHON (a Python with PyMuPDF; else `python3`). BUILD_DIR is where PDFs go (else a temporary folder).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');
const texBin = process.env.TEX_BIN;
const exe = (name) => (texBin ? join(texBin, process.platform === 'win32' ? `${name}.exe` : name) : name);
const typst = process.env.TYPST ?? 'typst';
const python = process.env.PYTHON ?? 'python3';
const out = process.env.BUILD_DIR ?? mkdtempSync(join(tmpdir(), 'papers-templates-'));
mkdirSync(out, { recursive: true });

const field = (toml, key) => new RegExp(`^${key}\\s*=\\s*"([^"]+)"`, 'm').exec(toml)?.[1];
let failed = 0;

for (const id of readdirSync(root).sort()) {
    const dir = join(root, id);
    const manifest = join(dir, 'template.toml');
    if (!existsSync(manifest)) continue;
    const m = readFileSync(manifest, 'utf8');
    const rootFile = field(m, 'root');
    const engine = field(m, 'engine') ?? 'pdflatex';
    if (!rootFile) throw new Error(`${id}: template.toml has no root`);
    const t0 = Date.now();
    let pdf;
    if (engine === 'typst') {
        pdf = join(out, `${id}.pdf`);
        execFileSync(typst, ['compile', '--root', dir, join(dir, rootFile), pdf], { stdio: 'pipe' });
    } else {
        const work = mkdtempSync(join(out, `${id}-`));
        cpSync(dir, work, { recursive: true });
        const base = rootFile.replace(/\.tex$/, '');
        const run = (program, args) => {
            try {
                execFileSync(exe(program), args, { cwd: work, stdio: 'pipe' });
            } catch {
                // nonstopmode: the log says what went wrong, and the checks below decide.
            }
        };
        run(engine, ['-interaction=nonstopmode', rootFile]);
        if (existsSync(join(work, 'references.bib'))) run('bibtex', [base]);
        run(engine, ['-interaction=nonstopmode', rootFile]);
        run(engine, ['-interaction=nonstopmode', rootFile]);
        const errors = readFileSync(join(work, `${base}.log`), 'utf8')
            .split('\n')
            .filter((l) => l.startsWith('!'));
        if (errors.length) {
            console.error(`${id}: ${errors.join(' | ')}`);
            failed++;
        }
        pdf = join(work, `${base}.pdf`);
    }
    if (!existsSync(pdf)) {
        console.error(`${id}: no PDF`);
        failed++;
        continue;
    }
    const pages = execFileSync(
        python,
        ['-c', 'import pymupdf,sys; d=pymupdf.open(sys.argv[1]); p=d[0]; z=640/p.rect.width; p.get_pixmap(matrix=pymupdf.Matrix(z,z)).save(sys.argv[2]); print(d.page_count)', pdf, join(dir, 'thumbnail.png')],
        { encoding: 'utf8' },
    ).trim();
    console.log(`${id}: ${pages} pages, built in ${Date.now() - t0} ms`);
}
process.exit(failed ? 1 : 0);
