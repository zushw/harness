/**
 * The Python stack: PyPI, `requirements*.txt` read by name, and `unittest`.
 * Installed as tools/stacks/python.mjs. It imports nothing, so that it works from wherever it is
 * copied.
 */

export default {
  testCommands: ['^unittest\\b'],
  testRunners: ['unittest'],
  weakening: { skip: [/@unittest\.(skip|skipIf|skipUnless|expectedFailure)\b/g] },
  registries: {
    async pypi(name) {
      const url = `https://pypi.org/pypi/${encodeURIComponent(name)}/json`;
      const res = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { accept: 'application/json' } });
      if (res.status === 404) return { exists: false };
      if (!res.ok) return { unknown: `the registry answered ${res.status}` };
      const uploads = Object.values((await res.json())?.releases || {})
        .flat()
        .map((f) => f?.upload_time_iso_8601)
        .filter(Boolean)
        .sort();
      return { exists: true, created: uploads[0] };
    },
  },
  manifests: [
    {
      file: /^requirements[\w.-]*\.txt$/,
      ecosystem: 'pypi',
      read(text) {
        // a line that is an option, a path or a URL names nothing on the registry
        const names = String(text)
          .split('\n')
          .map((l) => l.trim().match(/^([A-Za-z0-9][\w.-]*)\s*(\[[^\]]*\])?\s*([<>=!~;#]|$)/)?.[1])
          .filter(Boolean);
        const otherIndex = /^\s*(-i|--index-url|--extra-index-url)\b/m.test(text);
        return { names: new Set(names), elsewhere: () => otherIndex };
      },
    },
  ],
};
