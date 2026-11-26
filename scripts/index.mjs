// Writes index.json: every template's manifest, for the app's gallery to read in one request.
//
//   node scripts/index.mjs [--check]
//
// --check fails when index.json is not what the manifests say (CI).
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** The few TOML forms template.toml uses: `key = "string"`, `key = [ { … }, … ]` of inline tables, and the [fields]
 *  table of inline tables. Anything else is an error, so a manifest cannot silently say something the index drops. */
function parseManifest(text, id) {
    const m = { id, fields: {}, seeAlso: [] };
    let section = '';
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('#')) continue;
        if (line === '[fields]') {
            section = 'fields';
            continue;
        }
        const kv = /^([a-z-]+)\s*=\s*(.*)$/.exec(line);
        if (!kv) throw new Error(`${id}: cannot read "${line}"`);
        const [, key, value] = kv;
        if (section === 'fields') {
            const t = /^\{\s*text\s*=\s*("(?:[^"\\]|\\.)*")\s*(?:,\s*join\s*=\s*("(?:[^"\\]|\\.)*"))?\s*\}$/.exec(value);
            if (!t) throw new Error(`${id}: fields.${key} must be { text = "…", join = "…" }`);
            m.fields[key] = { text: JSON.parse(t[1]), ...(t[2] ? { join: JSON.parse(t[2]) } : {}) };
        } else if (key === 'see-also') {
            let body = value;
            while (!body.trimEnd().endsWith(']')) body += lines[++i];
            for (const e of body.matchAll(/\{\s*name\s*=\s*("(?:[^"\\]|\\.)*")\s*,\s*url\s*=\s*("(?:[^"\\]|\\.)*")\s*\}/g)) m.seeAlso.push({ name: JSON.parse(e[1]), url: JSON.parse(e[2]) });
        } else {
            if (!value.startsWith('"')) throw new Error(`${id}: ${key} must be a string`);
            m[key] = JSON.parse(value);
        }
    }
    for (const k of ['name', 'description', 'category', 'format', 'engine', 'root', 'licence', 'thumbnail']) if (typeof m[k] !== 'string') throw new Error(`${id}: ${k} is required`);
    return m;
}

const files = (dir, rel = '') =>
    readdirSync(join(dir, rel), { withFileTypes: true }).flatMap((e) => {
        const p = rel ? `${rel}/${e.name}` : e.name;
        return e.isDirectory() ? files(dir, p) : [p];
    });

const templates = readdirSync('.', { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(e.name, 'template.toml')))
    .map((e) => e.name)
    .sort()
    .map((id) => ({ ...parseManifest(readFileSync(join(id, 'template.toml'), 'utf8'), id), files: files(id).filter((f) => f !== 'template.toml' && f !== 'thumbnail.png').sort() }));

const text = `${JSON.stringify({ version: 1, templates }, null, 2)}\n`;
if (process.argv.includes('--check')) {
    if (!existsSync('index.json') || readFileSync('index.json', 'utf8') !== text) {
        console.error('index.json is out of date: run node scripts/index.mjs');
        process.exit(1);
    }
} else writeFileSync('index.json', text);
console.log(`${templates.length} templates`);
