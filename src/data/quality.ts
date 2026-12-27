/**
 * The quality matrices on /quality: every kind of check the SolisCode repositories run,
 * and the tool that runs it in each stack. Gathered from the repositories' build files,
 * scripts, hooks and agent instructions (December 2026).
 *
 * To change a matrix, edit the rows here; the page renders whatever is listed.
 */

/** A repository, shown as a short label next to a tool that only some repositories use. */
export type Repo =
  | 'parent'
  | 'test'
  | 'common'
  | 'quant'
  | 'market'
  | 'simulator'
  | 'webui'
  | 'sunbeam'
  | 'webkit'
  | 'website';

/** `slug` is the repository's name on GitHub, under github.com/soliscode. */
export const repos: Record<Repo, { name: string; slug: string; stack: string; summary: string }> = {
  parent: {
    name: 'soliscode-parent',
    slug: 'soliscode-parent',
    stack: 'Java',
    summary: 'The shared Maven parent. It defines and locks the Java gates every other Java repository inherits.',
  },
  test: {
    name: 'SolisCode Test',
    slug: 'soliscode-test',
    stack: 'Java · TypeScript',
    summary: 'JUnit 6 test suites and assertions for the JDK interfaces, and the library’s website.',
  },
  common: { name: 'soliscode-common', slug: 'soliscode-common', stack: 'Java', summary: 'Core and collection libraries.' },
  quant: { name: 'soliscode-quant', slug: 'soliscode-quant', stack: 'Java', summary: 'Fixed-income analytics.' },
  market: {
    name: 'soliscode-market',
    slug: 'soliscode-market',
    stack: 'Java · TypeScript',
    summary: 'A trading venue: matching, RFQ and market data over FIX.',
  },
  simulator: {
    name: 'soliscode-simulator',
    slug: 'soliscode-simulator',
    stack: 'Java',
    summary: 'Drives simulated traders against the market.',
  },
  webui: {
    name: 'soliscode-webui',
    slug: 'soliscode-webui',
    stack: 'TypeScript · Java · Protobuf',
    summary: 'A web UI framework with a React client and a Java server.',
  },
  sunbeam: {
    name: 'Sunbeam',
    slug: 'sunbeam',
    stack: 'TypeScript',
    summary: 'A VS Code extension for supervising AI coding sessions, and its website.',
  },
  webkit: {
    name: 'soliscode-webkit',
    slug: 'soliscode-webkit',
    stack: 'TypeScript · Astro',
    summary: 'The design system every SolisCode site is built from.',
  },
  website: {
    name: 'soliscode-website',
    slug: 'soliscode-website',
    stack: 'TypeScript · Astro',
    summary: 'This website.',
  },
};

/** The repositories with an Astro website. */
const sites: Repo[] = ['website', 'webkit', 'sunbeam', 'test'];

export interface Tool {
  /** The tool, as its project names it. */
  name: string;
  /** How it is set up: thresholds, what fails the build. */
  note?: string;
  /** The repositories that use it. Leave out when every repository in that stack does. */
  repos?: Repo[];
  /** Set when the tool does not block every merge. */
  when?: 'Release' | 'On request' | 'Nightly';
}

export interface Check {
  name: string;
  /** What the check catches, in a few words. */
  catches: string;
  java?: Tool[];
  typescript?: Tool[];
  /** Tools that work across stacks, or for Protobuf, HTML, Markdown, Python and shell. */
  other?: Tool[];
}

export interface Matrix {
  id: string;
  title: string;
  intro: string;
  checks: Check[];
}

export const matrices: Matrix[] = [
  {
    id: 'static-analysis',
    title: 'Static analysis',
    intro: 'Checks that read the code without running it. A finding fails the build, the same as a compile error.',
    checks: [
      {
        name: 'Compile and type check',
        catches: 'Type errors and compiler warnings',
        java: [{ name: 'javac (Java 25)', note: 'Compiler warnings fail the build.' }],
        typescript: [
          {
            name: 'tsc',
            note: 'strict, plus noUncheckedIndexedAccess. Sunbeam adds exactOptionalPropertyTypes, noImplicitOverride and noPropertyAccessFromIndexSignature.',
          },
          { name: 'astro check', note: 'Strict TypeScript in every Astro page and component.', repos: sites },
        ],
      },
      {
        name: 'Bug patterns',
        catches: 'Code that compiles but is almost certainly wrong',
        java: [
          { name: 'Error Prone', note: 'Every warning is an error. Options that switch checks off are refused.' },
          { name: 'SpotBugs', note: 'Bytecode analysis at verify; effort and threshold are fixed.' },
        ],
        typescript: [
          {
            name: 'typescript-eslint (strict-type-checked)',
            note: 'Floating promises, unsafe any, non-exhaustive switches.',
          },
        ],
      },
      {
        name: 'Null safety',
        catches: 'Null dereferences',
        java: [{ name: 'NullAway + JSpecify', note: 'JSpecify mode, so generic type arguments and array contents are checked too.' }],
        typescript: [{ name: 'tsc strictNullChecks', note: 'With noUncheckedIndexedAccess, so array and map reads can be undefined.' }],
      },
      {
        name: 'Lint and style',
        catches: 'Hard-to-read code and banned constructs',
        java: [
          {
            name: 'Checkstyle',
            note: 'A shared set of about 70 rules: complexity ≤ 15, methods ≤ 200 lines, no System.out, no Thread.sleep.',
          },
        ],
        typescript: [
          { name: 'ESLint + typescript-eslint', note: 'stylistic-type-checked; every disable comment must give its reason.' },
          { name: 'eslint-plugin-react-hooks', repos: ['webui'] },
          { name: 'eslint-plugin-astro', repos: sites },
        ],
      },
      {
        name: 'Formatting',
        catches: 'Inconsistent layout',
        java: [
          {
            name: 'Spotless + palantir-java-format',
            note: 'Checked at the gate and applied by the pre-commit hook. Checkstyle’s layout rules agree with it.',
          },
        ],
        typescript: [{ name: 'Prettier', note: 'Checked at the gate. Sunbeam’s pre-commit hook also applies it.' }],
        other: [
          { name: 'markdownlint-cli2', note: 'Markdown.', repos: ['parent', 'test', 'common', 'quant', 'simulator', 'sunbeam'] },
          { name: 'Ruff format', note: 'Python.', repos: ['parent', 'market', 'simulator', 'webui'] },
        ],
      },
      {
        name: 'Project-specific rules',
        catches: 'Breaking a design decision',
        java: [
          {
            name: 'Custom Checkstyle rule sets',
            note: 'For example, no direct wall-clock reads and strict layer isolation. Each rule has a fixture build that must fail on it.',
            repos: ['market', 'simulator', 'webui'],
          },
        ],
        typescript: [{ name: 'ESLint no-restricted-syntax', note: 'Only the git module may start a git process.', repos: ['sunbeam'] }],
      },
      {
        name: 'Architecture',
        catches: 'Cycles and layers that depend the wrong way',
        java: [
          {
            name: 'ArchUnit',
            note: 'Eight shared rules: no package cycles, no field injection, no generic exceptions, no internal packages used from outside, and more.',
          },
        ],
        typescript: [
          { name: 'dependency-cruiser', note: 'No cycles; each layer imports only what it may; webviews cannot reach Node or VS Code.' },
        ],
      },
      {
        name: 'Unused code and dependencies',
        catches: 'Dead code and dependencies nobody uses',
        java: [
          { name: 'Error Prone', note: 'Unused variables and methods are warnings, so they fail the build.' },
          { name: 'Maven Dependency Plugin (analyze)', note: 'Unused declared and used-but-undeclared dependencies fail the build.' },
        ],
        typescript: [{ name: 'Knip', note: 'Unused files, exports, types and dependencies.' }],
      },
      {
        name: 'Scripts and workflows',
        catches: 'Bugs in the build’s own scripts',
        other: [
          { name: 'ShellCheck', note: 'Every shell script.', repos: ['parent', 'test', 'common', 'quant', 'market', 'webui'] },
          { name: 'Ruff + mypy', note: 'Lint and type checks for the Python hooks and tools.', repos: ['parent', 'market', 'simulator', 'webui'] },
          { name: 'actionlint + zizmor', note: 'Correctness and security of the GitHub workflows.', repos: ['parent', 'test', 'common'] },
        ],
      },
      {
        name: 'API documentation',
        catches: 'Missing or broken docs',
        java: [{ name: 'Javadoc (doclint all)', note: 'Every public and protected member needs a comment; any warning fails.' }],
        typescript: [
          {
            name: 'TypeDoc',
            note: 'Every export of a public package needs a comment, and every {@link} must resolve; any warning fails.',
            repos: ['webui'],
          },
          { name: 'eslint-plugin-jsdoc', note: 'Comments on exports, with @param names that match the signature.', repos: ['webui'] },
        ],
        other: [{ name: 'Link checker (Python)', note: 'Every relative link and anchor in the user guide.', repos: ['parent'] }],
      },
      {
        name: 'Markup and links',
        catches: 'Invalid HTML and broken links on the websites',
        other: [
          { name: 'html-validate', note: 'Every built page.', repos: sites },
          { name: 'lychee', note: 'Internal and external links on every built page.', repos: sites },
        ],
      },
      {
        name: 'Copyright headers',
        catches: 'Files without a licence header',
        java: [{ name: 'Checkstyle header rule', note: 'Copyright line and SPDX identifier on every file.' }],
        typescript: [
          {
            name: 'eslint-plugin-headers',
            note: 'The same copyright and SPDX lines on every TypeScript and Astro file.',
            repos: ['webui', 'sunbeam', 'webkit', 'website'],
          },
        ],
      },
      {
        name: 'Spelling',
        catches: 'Typos in code, docs and config',
        other: [
          {
            name: 'cspell',
            note: 'With a project word list.',
            repos: ['parent', 'test', 'common', 'quant', 'simulator', 'webui', 'sunbeam'],
          },
        ],
      },
      {
        name: 'Accessibility',
        catches: 'Pages and components some people cannot use',
        java: [{ name: 'axe-core for Playwright (Java)', note: 'Every admin-UI page, WCAG 2.1 AA.', repos: ['simulator'] }],
        typescript: [
          { name: 'eslint-plugin-jsx-a11y', note: 'The static half: JSX checked as it is written.', repos: ['webui'] },
          { name: '@axe-core/playwright', note: 'The run-time half, in the end-to-end suites. WCAG 2.1 AA.', repos: ['webui', 'market'] },
          { name: 'pa11y-ci', note: 'Every page of every website, in both light and dark themes.', repos: sites },
          { name: 'Contrast test', note: 'Every text and background token pair meets WCAG AA in both themes.', repos: ['webkit'] },
        ],
      },
      {
        name: 'Schemas',
        catches: 'Invalid protocol and configuration definitions',
        java: [{ name: 'json-schema-validator', note: 'Scenarios, deployments and bundles.', repos: ['simulator'] }],
        typescript: [{ name: 'Ajv', note: 'The app schema is compiled at build time.', repos: ['webui'] }],
        other: [{ name: 'buf lint', note: 'Protobuf, STANDARD rules.', repos: ['webui'] }],
      },
    ],
  },
  {
    id: 'testing',
    title: 'Testing',
    intro: 'Tests at every scale, from a single method to a weekly multi-hour soak, plus checks that the tests themselves can fail.',
    checks: [
      {
        name: 'Unit tests',
        catches: 'Wrong behavior in one unit',
        java: [{ name: 'JUnit 6 + AssertJ', note: 'Run by Maven Surefire.' }],
        typescript: [
          { name: 'Vitest', note: 'With Testing Library for React.', repos: ['webui'] },
          { name: 'Mocha', note: 'With a check for leaked handles.', repos: ['sunbeam'] },
        ],
        other: [{ name: 'Python unittest, shell tests, node:test', note: 'For the build scripts, hooks and release tooling.' }],
      },
      {
        name: 'Property-based tests',
        catches: 'Edge cases nobody thought to write',
        java: [{ name: 'jqwik', repos: ['webui'] }],
      },
      {
        name: 'Contract suites',
        catches: 'Implementations that break an interface’s rules',
        java: [
          { name: 'SolisCode Test contracts', note: 'Ready-made suites for the JDK’s interfaces.', repos: ['test', 'common', 'quant'] },
          { name: 'Plugin TCK', note: 'Every data-source plugin runs the same suite.', repos: ['webui', 'market', 'simulator'] },
        ],
        other: [
          { name: 'Shared JSON test vectors', note: 'The Java server and the TypeScript client must both pass them.', repos: ['webui'] },
          { name: 'Token consistency test', note: 'The design tokens are the same in JSON and CSS.', repos: ['webkit'] },
        ],
      },
      {
        name: 'Mutation testing',
        catches: 'Tests that cannot fail',
        java: [
          {
            name: 'PIT',
            note: 'Changed code at merge, everything at release. Every module sets a mutation-score floor.',
          },
          {
            name: 'SolisCode Test breakables',
            note: 'Deliberately broken implementations, each with a named fault, that the contract tests must catch.',
            repos: ['test', 'common'],
          },
        ],
        typescript: [
          {
            name: 'StrykerJS',
            note: 'Changed files at merge, with a mutation-score floor per package.',
            repos: ['webui', 'sunbeam'],
          },
        ],
      },
      {
        name: 'Concurrency',
        catches: 'Races and deadlocks',
        java: [
          {
            name: 'SolisCode Test @ConcurrencyTest',
            note: 'Repeated runs, timeouts and deadlock detection, with no sleeps.',
            repos: ['test', 'common'],
          },
        ],
      },
      {
        name: 'Integration tests',
        catches: 'Parts that do not work together',
        java: [
          { name: 'Maven Failsafe', note: 'Tagged so the slowest run only at release or on request.' },
          { name: 'Testcontainers', note: 'Kafka, PostgreSQL and the venue in containers.', repos: ['webui', 'market'] },
          { name: 'WireMock, embedded etcd, real FIX sessions', repos: ['webui', 'market', 'simulator'] },
        ],
        typescript: [{ name: '@vscode/test-electron', note: 'A real VS Code driving a scriptable mock agent.', repos: ['sunbeam'] }],
      },
      {
        name: 'Browser end-to-end',
        catches: 'A UI that does not work in a browser',
        java: [{ name: 'Playwright for Java', note: 'Headless Chrome against the admin UI.', repos: ['simulator'] }],
        typescript: [
          {
            name: 'Playwright',
            note: 'Always builds the server and client first and never reuses a running server.',
            repos: ['webui'],
          },
          { name: 'Playwright', note: 'The market admin UI, in dev and production modes.', repos: ['market'], when: 'On request' },
        ],
      },
      {
        name: 'Visual regression',
        catches: 'Unintended changes to how the UI looks',
        typescript: [
          { name: 'Playwright toHaveScreenshot', note: 'Core panels and every component, in light and dark themes.', repos: ['webui', 'webkit'] },
        ],
      },
      {
        name: 'System tests',
        catches: 'Whole-system failures',
        java: [{ name: 'JUnit platform suites', note: 'The installed venue, end to end over the FIX wire.', repos: ['market'] }],
      },
      {
        name: 'Chaos and soak',
        catches: 'Failures that take hours or a crash to show',
        java: [
          { name: 'Chaos scenarios', note: 'Multi-host faults.', repos: ['market'], when: 'Nightly' },
          {
            name: 'Soak suite',
            note: 'Hours long, against a released build. A public release needs a passing soak within ten commits.',
            repos: ['market'],
            when: 'Release',
          },
        ],
      },
      {
        name: 'Golden files',
        catches: 'Unintended changes to stored data',
        typescript: [{ name: 'Mocha golden-file test', note: 'The persisted store format.', repos: ['sunbeam'] }],
      },
      {
        name: 'Smoke test in a clean install',
        catches: 'A package that only works on the build machine',
        java: [{ name: 'Plugin template build', note: 'Built as an outside project against the packaged SPI.', repos: ['webui'] }],
        typescript: [
          { name: 'VSIX smoke test', note: 'Installed into a clean VS Code with no other extensions.', repos: ['sunbeam'] },
          { name: 'Panel-pack template build', note: 'From packed tarballs, outside the repository.', repos: ['webui'] },
        ],
      },
      {
        name: 'Coverage',
        catches: 'Code no test runs',
        java: [
          {
            name: 'JaCoCo',
            note: 'Every module must set a line-coverage floor (most are 80–99%); no method may miss more than 3 complexity points.',
          },
        ],
        typescript: [
          { name: 'Vitest V8 coverage', note: 'A floor in every package; the protocol package needs 80% lines and 90% branches.', repos: ['webui'] },
          { name: 'c8', note: 'Line and branch floors over the unit and integration runs.', repos: ['sunbeam'] },
        ],
      },
      {
        name: 'Tests of the gates',
        catches: 'A gate that has quietly stopped working',
        java: [
          {
            name: 'Maven Invoker',
            note: 'Builds that must each fail on their own gate, even with that gate’s skip switch set.',
            repos: ['parent'],
          },
        ],
        typescript: [{ name: 'ESLint self-test', note: 'Proves the security rules apply to every path they claim.', repos: ['webui'] }],
        other: [{ name: 'semgrep --test', note: 'Every custom rule has fixtures it must flag.', repos: ['webui'] }],
      },
    ],
  },
  {
    id: 'performance',
    title: 'Performance',
    intro: 'Speed and size are checked against numbers written down in advance, not judged by eye.',
    checks: [
      {
        name: 'Benchmarks against a baseline',
        catches: 'Slowdowns',
        java: [
          {
            name: 'JMH + SolisCode performance plugin',
            note: 'Compared with a committed baseline per machine; waits for a quiet machine. A release needs a passing run.',
            repos: ['parent', 'common'],
            when: 'Release',
          },
        ],
      },
      {
        name: 'Latency targets',
        catches: 'Missed service levels',
        java: [{ name: 'JUnit latency and throughput tests', note: 'p99 targets asserted, across three network topologies.', repos: ['market'] }],
        other: [{ name: 'Feed SLA gate (shell + Python)', note: 'p99 with the event feed within 10% of without it.', repos: ['market'] }],
      },
      {
        name: 'Allocation',
        catches: 'Garbage on hot paths',
        java: [{ name: 'JMH GC profiler', note: 'Zero bytes per operation on the matching and order-entry paths.', repos: ['market'] }],
      },
      {
        name: 'Size and page budgets',
        catches: 'Bloated downloads and slow pages',
        typescript: [
          { name: 'Package check script', note: 'A size budget for every bundle.', repos: ['sunbeam'] },
          { name: 'Lighthouse CI', note: 'Performance, accessibility and best-practice budgets, run locally.', repos: ['website'] },
        ],
      },
    ],
  },
  {
    id: 'supply-chain',
    title: 'Dependencies and security',
    intro: 'What the code depends on is checked as strictly as the code itself.',
    checks: [
      {
        name: 'Dependency hygiene',
        catches: 'Conflicting, floating or undeclared dependencies',
        java: [
          {
            name: 'Maven Enforcer',
            note: 'Convergence, upper bounds, no version ranges, no duplicate classes, Java 25 and Maven 3.9.',
          },
        ],
        typescript: [{ name: 'dependency-cruiser', note: 'Every import declared; no dev dependencies at run time.', repos: ['sunbeam'] }],
      },
      {
        name: 'Banned dependencies',
        catches: 'Libraries we have decided not to use',
        java: [
          {
            name: 'Maven Enforcer',
            note: 'commons-logging, Log4j 1, JUnit 4, Joda-Time, the javax EE APIs; Kafka is kept off the venue classpath.',
          },
        ],
      },
      {
        name: 'Licences',
        catches: 'Incompatible licences',
        java: [{ name: 'License Maven Plugin', note: 'OSI-approved only; strong copyleft barred from anything shipped.' }],
        typescript: [
          { name: 'Third-party notices check', note: 'Built from what actually ships; fails if out of date.', repos: ['sunbeam'] },
          { name: 'license-checker-rseidelsohn', note: 'Production dependencies against an allowlist.', repos: ['webui'] },
        ],
      },
      {
        name: 'Known vulnerabilities',
        catches: 'Dependencies with published CVEs',
        java: [{ name: 'OWASP Dependency-Check', note: 'Fails on CVSS 7 or higher.', repos: ['market', 'webui'] }],
        typescript: [{ name: 'pnpm audit', note: 'Production dependencies, high severity and up.', repos: ['webui'] }],
        other: [{ name: 'OSV-Scanner', note: 'Maven and npm lockfiles alike. Fails on High and Critical.' }],
      },
      {
        name: 'Security lint',
        catches: 'Injection sinks and insecure APIs',
        java: [{ name: 'FindSecBugs', note: 'The SpotBugs security rules.' }],
        typescript: [
          { name: 'eslint-plugin-no-unsanitized', repos: ['webui', 'sunbeam'] },
          { name: 'eslint-plugin-security', note: 'Every rule raised to error; innerHTML and document.write banned.', repos: ['webui'] },
        ],
      },
      {
        name: 'SAST',
        catches: 'Vulnerable patterns across the code base',
        other: [
          {
            name: 'Semgrep',
            note: 'Custom browser-security rules plus the TypeScript, React and XSS packs. Fails on timeouts and partial parses too.',
            repos: ['webui'],
          },
        ],
      },
      {
        name: 'Secrets',
        catches: 'Committed keys and tokens',
        other: [{ name: 'gitleaks', note: 'Staged changes before every commit; the full history before a release.' }],
      },
      {
        name: 'Content Security Policy',
        catches: 'A weakened CSP',
        typescript: [{ name: 'node:test policy tests', note: 'script-src may never be unsafe.', repos: ['webui'] }],
      },
      {
        name: 'Software bill of materials',
        catches: 'Shipping without a record of what is inside',
        java: [{ name: 'CycloneDX Maven plugin', note: 'Attached to every release.' }],
        typescript: [
          { name: '@cyclonedx/cyclonedx-npm', note: 'Published with each VSIX.', repos: ['sunbeam'] },
          { name: 'cdxgen', note: 'The pnpm workspace.', repos: ['webui'] },
        ],
      },
    ],
  },
  {
    id: 'release',
    title: 'Packaging and release',
    intro: 'A release is built from a recorded green build, and its packaging is checked before anyone can publish it.',
    checks: [
      {
        name: 'Package contents',
        catches: 'Missing, extra or unsigned files',
        java: [
          {
            name: 'GPG signing + Central Portal validation',
            note: 'A release stops at validation; only a person presses Publish.',
            repos: ['parent', 'test', 'common'],
          },
        ],
        typescript: [{ name: 'vsce', note: 'Only allow-listed files may ship, and packaging must give no warnings.', repos: ['sunbeam'] }],
      },
      {
        name: 'Module and API surface',
        catches: 'Accidental API changes',
        java: [
          {
            name: 'japicmp',
            note: 'Compared with the last release on Maven Central. An incompatible change needs a new major version.',
            repos: ['parent', 'test', 'common'],
          },
          { name: 'Plugin API signature test', note: 'Any change against the last release needs a version bump.', repos: ['market'] },
          { name: 'Exported-package and module-name checks', repos: ['common', 'quant'] },
        ],
        typescript: [
          { name: 'API Extractor', note: 'A change to the public API must update its report in the same change.', repos: ['webui'] },
        ],
        other: [{ name: 'buf breaking', note: 'Protobuf, against the last release tag.', repos: ['webui'] }],
      },
      {
        name: 'Cross-repository contracts',
        catches: 'Two projects drifting apart',
        java: [{ name: 'Schema identity test', note: 'Wire schemas byte-identical to the market release it targets.', repos: ['simulator'] }],
      },
      {
        name: 'Reproducible builds',
        catches: 'A release that cannot be rebuilt byte for byte',
        java: [
          {
            name: 'Maven Artifact Plugin (compare)',
            note: 'The release is rebuilt and compared with what was published.',
            repos: ['parent', 'test', 'common'],
            when: 'Release',
          },
        ],
      },
      {
        name: 'Green-build record',
        catches: 'Releasing something that was never fully built',
        other: [
          {
            name: 'verify.sh / gates.sh',
            note: 'A pass is recorded against the exact source tree, only on a clean tree with no skip flags. The release script refuses anything else.',
            repos: ['parent', 'test', 'common', 'quant', 'market', 'webui'],
          },
        ],
      },
    ],
  },
];

export interface Guardrail {
  name: string;
  how: string;
  tools: string;
}

/** Guardrails on the agents themselves, and on the process around them. These apply in every stack. */
export const guardrails: Guardrail[] = [
  {
    name: 'Gates that cannot be switched off',
    how: 'The shared parent fixes every skip switch as a literal, and a guard fails any project that weakens, narrows or re-versions a gate.',
    tools: 'Maven Enforcer (gate guard)',
  },
  {
    name: 'Ask before skipping',
    how: 'Before an agent runs a command with a skip or gate-narrowing flag, or writes a performance baseline, a person has to approve it.',
    tools: 'Claude Code PreToolUse hook',
  },
  {
    name: 'Hands off generated files',
    how: 'Edits to build output and generated code are refused, so a fix has to go to the source.',
    tools: 'Claude Code PreToolUse hook',
  },
  {
    name: 'Checks before commit and push',
    how: 'Changed code is formatted, compiled, checked and scanned for secrets before a commit. A push to main is refused if its commit skipped the hook.',
    tools: 'Git hooks, lefthook',
  },
  {
    name: 'Two-stage review',
    how: 'Every design is reviewed before code is written, and every change before it merges: first by Claude reviewer agents until they approve, then once by OpenAI Codex, against a written review standard.',
    tools: 'Claude Code agents, Codex CLI',
  },
  {
    name: 'Flaky is not green',
    how: 'A gate that passes only on a re-run is reported as flaky. Findings in code nobody touched are fixed, filed or suppressed with a tracked issue, never ignored.',
    tools: 'Agent rules',
  },
  {
    name: 'Contributor agreement',
    how: 'The CLA is checked before a merge.',
    tools: 'CLA check script',
  },
];

/** Where the gates run, from the fastest loop to the slowest. */
export const stages = [
  {
    name: 'While editing',
    detail: 'The fast subset, run by the agent after each change.',
    java: 'mvn -P soliscode-iterate verify',
    typescript: 'npm run check',
  },
  {
    name: 'Before each commit',
    detail: 'Git hooks format, compile and check what changed, and scan it for secrets.',
    java: 'pre-commit hook',
    typescript: 'lefthook',
  },
  {
    name: 'Before merge',
    detail: 'Every gate on a clean build, recorded, plus the two-stage review.',
    java: 'scripts/verify.sh',
    typescript: 'npm run check:full',
  },
  {
    name: 'Before release',
    detail: 'The full suite, plus the release-only tests, performance runs, soaks and reproducibility checks.',
    java: 'scripts/release/release.sh',
    typescript: 'tools/release/gates.sh',
  },
];
