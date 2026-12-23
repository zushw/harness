/**
 * docs-check extension — NestJS + Sequelize.
 *
 * Loaded by tools/docs-check.mjs when tools/harness.config.json lists it under `extensions`.
 * It adds what only this stack knows how to inventory:
 *
 *   - routes, from `@Controller('base')` + `@Get('sub')` and friends — so a document citing
 *     `GET /core/things` is checked against what the controllers really mount;
 *   - migrations, from the 14-digit stamps under the migrations root — so a document citing
 *     `20260909000000-create-things` is checked against the files;
 *   - `configService.get('KEY')` as a way of reading the environment, for env-key-consumers;
 *   - `*.module.ts` as a hop the import walk does not cross: importing a module is wiring, not a
 *     dependency on the key's meaning.
 *
 * Configuration, under `nestjs` in tools/harness.config.json (see harness.config.patch.json):
 *   routePrefixes  — the absolute route prefixes worth checking (`/core`, `/health`); relative
 *                    route citations (`DELETE /:id`) are skipped on purpose — they cannot be
 *                    resolved without knowing the controller.
 *   migrationsRoot — where the migrations live (`sequelize`).
 * Floors: `floors.routes`, `floors.migrations` — below them the family is not checked and the
 * gate says so, because a sweep that finds nothing passes green.
 *
 */

export default function extend(api) {
  const { fs, read, sourceFiles, execFileSync, config, floors, accuse } = api;
  const nest = { routePrefixes: ['/core'], migrationsRoot: 'sequelize', ...(config.nestjs || {}) };

  /** `:id`, `:orderId` and `{phone}` are the same hole: the parameter name is not contract. */
  const normalizeRoute = (r) => r.replace(/:[A-Za-z0-9_]+/g, ':p').replace(/\{[^}]+\}/g, ':p').replace(/\/$/, '');

  /** The routes the controllers really mount: `@Controller` base + the verb decorator's path. */
  function routesInCode() {
    const routes = new Set();
    const files = (sourceFiles(['.ts']) || []).filter((f) => f.endsWith('.controller.ts'));
    for (const f of files) {
      const src = read(f);
      const c = src.match(/@Controller\(\s*'([^']*)'/);
      if (!c) continue;
      const base = c[1].replace(/^\/|\/$/g, '');
      for (const m of src.matchAll(/@(Get|Post|Put|Patch|Delete)\(\s*(?:'([^']*)')?\s*\)/g)) {
        const sub = (m[2] || '').replace(/^\/|\/$/g, '');
        routes.add(`${m[1].toUpperCase()} /${[base, sub].filter(Boolean).join('/')}`);
      }
    }
    return routes;
  }

  function migrationsInTree() {
    try {
      return new Set(
        execFileSync('git', ['ls-files', `${nest.migrationsRoot}/*`], { encoding: 'utf8' })
          .split('\n')
          .map((f) => (f.match(/(\d{14}-[a-z0-9-]+)/) || [])[1])
          .filter(Boolean),
      );
    } catch {
      return new Set();
    }
  }

  const families = [];

  const routes = routesInCode();
  if (routes.size >= (floors.routes || 0) && routes.size > 0) {
    const alive = new Set([...routes].map(normalizeRoute));
    const prefix = new RegExp(`^(${nest.routePrefixes.map((p) => p.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|')})\\b`);
    families.push({
      kind: 'route',
      cite: /`(GET|POST|PUT|PATCH|DELETE) (\/[A-Za-z0-9/_:{}.-]*)`/g,
      skip: (m) => !prefix.test(m[2]),
      alive: (m) => alive.has(normalizeRoute(`${m[1]} ${m[2]}`)),
      id: (m) => `${m[1]} ${m[2]}`,
      message: (id) => `cites \`${id}\`, and no controller mounts that route — the consuming apps read this document to know what to call`,
    });
  } else if (floors.routes > 0) {
    accuse('dead-identifier', 'src/', 1, `route inventory below the floor: ${routes.size} routes (floor ${floors.routes}) — an empty sweep passes green`);
  }

  const migrations = migrationsInTree();
  if (migrations.size >= (floors.migrations || 0) && migrations.size > 0) {
    const list = [...migrations];
    families.push({
      kind: 'migration',
      cite: /(\d{14}-[a-z0-9-]+)/g,
      // by PREFIX, not equality: prose truncates a long name with an ellipsis, and the 14-digit stamp is already unique
      alive: (m) => list.some((name) => name.startsWith(m[1])),
      id: (m) => m[1],
      message: (id) => `cites migration \`${id}\`, which does not exist under \`${nest.migrationsRoot}/\` — the name changed, or it was never created`,
    });
  } else if (floors.migrations > 0) {
    accuse('dead-identifier', `${nest.migrationsRoot}/`, 1, `migration inventory below the floor: ${migrations.size} (floor ${floors.migrations}) — an empty sweep passes green`);
  }

  return {
    deadIdentifierFamilies: families,
    envReadPatterns: [
      // `configService.get('X')`, `config.get<number>('X')`
      (src, key) => new RegExp(`\\.get\\s*(<[^>]*>)?\\s*\\(\\s*['"\`]${key}['"\`]`).test(src),
    ],
    importHopStop: [/\.module\.ts$/],
    checks: {},
  };
}
