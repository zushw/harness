/**
 * The JavaScript and TypeScript stack: the npm registry, and `package.json` read by name.
 * Installed as tools/stacks/javascript.mjs. It imports nothing, so that it works from wherever
 * it is copied.
 */

const SECTIONS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];

export default {
  registries: {
    async npm(name) {
      const url = `https://registry.npmjs.org/${name.replace('/', '%2F')}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { accept: 'application/json' } });
      if (res.status === 404) return { exists: false };
      if (!res.ok) return { unknown: `the registry answered ${res.status}` };
      return { exists: true, created: (await res.json())?.time?.created };
    },
  },
  manifests: [
    {
      file: /^package\.json$/,
      ecosystem: 'npm',
      read(text) {
        let json = {};
        try {
          json = JSON.parse(text) || {};
        } catch {
          /* a file that does not parse names nothing; the package manager will say so */
        }
        const names = SECTIONS.flatMap((s) => Object.entries(json[s] || {}))
          // a package of this same repository, not of the registry
          .filter(([, v]) => !/^(workspace|file|link|portal):/.test(v))
          .map(([name]) => name);
        // a scoped name may live on a private registry
        return { names: new Set(names), elsewhere: (name) => name.startsWith('@') };
      },
    },
  ],
};
