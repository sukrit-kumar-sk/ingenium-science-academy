#!/usr/bin/env node
/**
 * Static & cross-check verifier for Ingenium Science Academy Supabase SQL,
 * RLS security invariants, seed data, and generated TypeScript Database types.
 *
 * Run via: npm run db:verify
 */

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const errors = [];
const checks = [];

function pass(message) {
  checks.push(`PASS  ${message}`);
}

function fail(message) {
  errors.push(`FAIL  ${message}`);
}

function readRequired(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) {
    fail(`Missing required file: ${relPath}`);
    return null;
  }
  return fs.readFileSync(fullPath, "utf8");
}

/**
 * Strip SQL comments (-- ... and /* ... *\/) while preserving string literals
 * and $$ dollar-quoted bodies, and verify balanced quotes, parens, and $$.
 */
function checkSqlSyntaxBalance(relPath, sql) {
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;
  let dollarTag = null;
  let parenDepth = 0;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1] ?? "";

    if (inLineComment) {
      if (ch === "\n") inLineComment = false;
      continue;
    }

    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (dollarTag !== null) {
      if (sql.startsWith(dollarTag, i)) {
        i += dollarTag.length - 1;
        dollarTag = null;
      }
      continue;
    }

    if (inSingleQuote) {
      if (ch === "'" && next === "'") {
        i++; // escaped quote
      } else if (ch === "'") {
        inSingleQuote = false;
      }
      continue;
    }

    if (inDoubleQuote) {
      if (ch === '"' && next === '"') {
        i++;
      } else if (ch === '"') {
        inDoubleQuote = false;
      }
      continue;
    }

    // Outside literals/comments
    if (ch === "-" && next === "-") {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === "'") {
      inSingleQuote = true;
      continue;
    }
    if (ch === '"') {
      inDoubleQuote = true;
      continue;
    }
    if (ch === "$") {
      const match = sql.slice(i).match(/^\$([A-Za-z_][A-Za-z0-9_]*)?\$/);
      if (match) {
        dollarTag = match[0];
        i += dollarTag.length - 1;
        continue;
      }
    }
    if (ch === "(") parenDepth++;
    if (ch === ")") {
      parenDepth--;
      if (parenDepth < 0) {
        fail(`${relPath}: unexpected closing parenthesis at offset ${i}`);
        return;
      }
    }
  }

  if (inSingleQuote) fail(`${relPath}: unclosed single-quoted string`);
  if (inDoubleQuote) fail(`${relPath}: unclosed double-quoted identifier`);
  if (inBlockComment) fail(`${relPath}: unclosed block comment`);
  if (dollarTag !== null)
    fail(`${relPath}: unclosed dollar-quote block (${dollarTag})`);
  if (parenDepth !== 0)
    fail(`${relPath}: unbalanced parentheses (depth=${parenDepth})`);

  if (
    !inSingleQuote &&
    !inDoubleQuote &&
    !inBlockComment &&
    dollarTag === null &&
    parenDepth === 0
  ) {
    pass(`${relPath}: balanced quotes, parentheses, and dollar-quoted blocks`);
  }
}

// -----------------------------------------------------------------------------
// 1. Verify required Supabase & TypeScript files exist
// -----------------------------------------------------------------------------
const configToml = readRequired("supabase/config.toml");
const seedSql = readRequired("supabase/seed.sql");
const rlsTestsSql = readRequired("supabase/tests/rls_tests.sql");
const bootstrapStaffSql = readRequired("supabase/bootstrap-first-staff.sql");
const databaseTs = readRequired("src/types/database.ts");

const migrationsDir = path.join(ROOT, "supabase/migrations");
const migrationFiles = fs.existsSync(migrationsDir)
  ? fs
      .readdirSync(migrationsDir)
      .filter((name) => name.endsWith(".sql"))
      .sort()
  : [];

if (migrationFiles.length < 4) {
  fail(
    `Expected at least 4 SQL migrations in supabase/migrations/, found ${migrationFiles.length}`
  );
} else {
  pass(`Found ${migrationFiles.length} SQL migrations in supabase/migrations/`);
}

const migrationContents = new Map();
for (const file of migrationFiles) {
  const rel = `supabase/migrations/${file}`;
  const content = readRequired(rel);
  if (content !== null) {
    migrationContents.set(rel, content);
    checkSqlSyntaxBalance(rel, content);
  }
}

if (seedSql !== null) checkSqlSyntaxBalance("supabase/seed.sql", seedSql);
if (rlsTestsSql !== null)
  checkSqlSyntaxBalance("supabase/tests/rls_tests.sql", rlsTestsSql);
if (bootstrapStaffSql !== null) {
  checkSqlSyntaxBalance(
    "supabase/bootstrap-first-staff.sql",
    bootstrapStaffSql
  );
  if (/@(?:gmail|yahoo|outlook|hotmail|icloud)\.com/i.test(bootstrapStaffSql)) {
    fail(
      "PRIVACY VIOLATION: supabase/bootstrap-first-staff.sql contains a real personal email domain"
    );
  } else {
    pass("supabase/bootstrap-first-staff.sql uses placeholder email only");
  }
}

// -----------------------------------------------------------------------------
// 2. Verify supabase/config.toml
// -----------------------------------------------------------------------------
if (configToml !== null) {
  if (!/project_id\s*=\s*"ingenium-science-academy"/.test(configToml)) {
    fail(
      'supabase/config.toml: missing project_id = "ingenium-science-academy"'
    );
  } else {
    pass('supabase/config.toml: project_id = "ingenium-science-academy"');
  }
  if (!/seed\.sql/.test(configToml)) {
    fail("supabase/config.toml: seed.sql reference not found");
  } else {
    pass("supabase/config.toml: seed.sql configured");
  }
}

const allMigrationsSql = Array.from(migrationContents.values()).join("\n\n");

// -----------------------------------------------------------------------------
// 3. Verify all 17 tables, RLS enablement, policies, and updated_at triggers
// -----------------------------------------------------------------------------
const REQUIRED_TABLES = [
  "profiles",
  "divisions",
  "students",
  "emergency_contacts",
  "consents",
  "staff_teachers",
  "subjects",
  "sessions",
  "assignments",
  "submissions",
  "attendance",
  "badges_earned",
  "announcements",
  "contact_messages",
  "feedback_responses",
  "staff_invites",
  "settings",
];

const REQUIRED_ENUMS = [
  "user_role",
  "registration_status",
  "submission_status",
  "consent_type",
  "feedback_respondent_role",
];

const REQUIRED_VIEWS = [
  "public_sessions",
  "public_divisions",
  "public_teachers",
];

const REQUIRED_FUNCTIONS = [
  "is_staff",
  "is_parent_of",
  "current_student_id",
  "is_approved_student",
  "current_student_division_id",
  "division_seats_left",
  "get_approved_student_sessions",
  "get_parent_approved_child_links",
];

for (const table of REQUIRED_TABLES) {
  const createRe = new RegExp(
    `CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?public\\.${table}\\b`,
    "i"
  );
  const rlsRe = new RegExp(
    `ALTER\\s+TABLE\\s+public\\.${table}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`,
    "i"
  );
  const policyRe = new RegExp(
    `CREATE\\s+POLICY\\s+\\w+\\s+ON\\s+public\\.${table}\\b`,
    "i"
  );
  const triggerRe = new RegExp(
    `CREATE\\s+TRIGGER\\s+\\w+\\s+BEFORE\\s+UPDATE\\s+ON\\s+public\\.${table}\\b`,
    "i"
  );

  if (!createRe.test(allMigrationsSql))
    fail(`Missing CREATE TABLE public.${table}`);
  if (!rlsRe.test(allMigrationsSql))
    fail(`Missing ENABLE ROW LEVEL SECURITY on public.${table}`);
  if (!policyRe.test(allMigrationsSql))
    fail(`Missing RLS policies on public.${table}`);
  if (!triggerRe.test(allMigrationsSql))
    fail(`Missing updated_at trigger on public.${table}`);
}
pass(
  `Checked all ${REQUIRED_TABLES.length} required tables for DDL, RLS, policies, and updated_at triggers`
);

for (const enumName of REQUIRED_ENUMS) {
  const re = new RegExp(
    `CREATE\\s+TYPE\\s+public\\.${enumName}\\s+AS\\s+ENUM`,
    "i"
  );
  if (!re.test(allMigrationsSql)) {
    fail(`Missing enum public.${enumName}`);
  }
}
pass(`Verified all ${REQUIRED_ENUMS.length} custom Postgres enums`);

// -----------------------------------------------------------------------------
// 4. Privacy & Kids' Security Invariants (agents.md §4)
// -----------------------------------------------------------------------------

// 4a. students.google_email MUST be nullable
const studentsTableMatch = allMigrationsSql.match(
  /CREATE\s+TABLE\s+public\.students\s*\(([\s\S]*?)\);/i
);
if (!studentsTableMatch) {
  fail("Could not parse public.students table definition");
} else {
  const googleEmailLine = studentsTableMatch[1]
    .split("\n")
    .find((line) => /\bgoogle_email\b/i.test(line));
  if (!googleEmailLine) {
    fail("public.students is missing google_email column");
  } else if (/NOT\s+NULL/i.test(googleEmailLine)) {
    fail(
      "PRIVACY VIOLATION: public.students.google_email must be nullable (NOT NULL found)"
    );
  } else {
    pass("public.students.google_email is nullable (Google account optional)");
  }
}

// 4b. public_sessions view must NEVER expose meet_link, classroom_link, recording_link
const publicSessionsMatch = allMigrationsSql.match(
  /CREATE\s+(?:OR\s+REPLACE\s+)?VIEW\s+public\.public_sessions\s+AS([\s\S]*?);/i
);
if (!publicSessionsMatch) {
  fail("Missing view public.public_sessions");
} else {
  const viewSql = publicSessionsMatch[1];
  for (const forbidden of ["meet_link", "classroom_link", "recording_link"]) {
    if (new RegExp(`\\b${forbidden}\\b`, "i").test(viewSql)) {
      fail(`PRIVACY VIOLATION: public.public_sessions exposes ${forbidden}`);
    }
  }
  pass(
    "public.public_sessions strictly excludes meet_link, classroom_link, and recording_link"
  );
}

// 4c. public_divisions view must NEVER expose classroom_link or classroom_code
const publicDivisionsMatch = allMigrationsSql.match(
  /CREATE\s+(?:OR\s+REPLACE\s+)?VIEW\s+public\.public_divisions\s+AS([\s\S]*?);/i
);
if (!publicDivisionsMatch) {
  fail("Missing view public.public_divisions");
} else {
  const viewSql = publicDivisionsMatch[1];
  for (const forbidden of ["classroom_link", "classroom_code"]) {
    if (new RegExp(`\\b${forbidden}\\b`, "i").test(viewSql)) {
      fail(`PRIVACY VIOLATION: public.public_divisions exposes ${forbidden}`);
    }
  }
  pass(
    "public.public_divisions strictly excludes classroom_link and classroom_code"
  );
}

// 4d. public_teachers view must NEVER expose profile_id
const publicTeachersMatch = allMigrationsSql.match(
  /CREATE\s+(?:OR\s+REPLACE\s+)?VIEW\s+public\.public_teachers\s+AS([\s\S]*?);/i
);
if (!publicTeachersMatch) {
  fail("Missing view public.public_teachers");
} else if (/\bprofile_id\b/i.test(publicTeachersMatch[1])) {
  fail("PRIVACY VIOLATION: public.public_teachers exposes profile_id");
} else {
  pass("public.public_teachers strictly excludes profile_id");
}

// 4e. sessions table must have ZERO anon policies and ONLY staff access
const sessionsPolicies = [
  ...allMigrationsSql.matchAll(
    /CREATE\s+POLICY\s+(\w+)\s+ON\s+public\.sessions\b([\s\S]*?);/gi
  ),
];
if (sessionsPolicies.length === 0) {
  fail("No RLS policies found on public.sessions");
} else {
  for (const [, name, body] of sessionsPolicies) {
    if (/\bTO\s+[^;]*\banon\b/i.test(body)) {
      fail(
        `PRIVACY VIOLATION: public.sessions policy ${name} grants access to anon`
      );
    }
    if (!/public\.is_staff\(\)/i.test(body)) {
      fail(
        `PRIVACY VIOLATION: public.sessions policy ${name} is not restricted to is_staff()`
      );
    }
  }
  pass(
    `public.sessions direct table policies (${sessionsPolicies.length}) are strictly staff-only`
  );
}

// 4f. Every SECURITY DEFINER function must pin SET search_path = public
const functionDefs = [
  ...allMigrationsSql.matchAll(
    /CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+public\.(\w+)\s*\([\s\S]*?AS\s+\$\$/gi
  ),
];
let secDefCount = 0;
for (const [header, fnName] of functionDefs) {
  if (/SECURITY\s+DEFINER/i.test(header)) {
    secDefCount++;
    if (!/SET\s+search_path\s*=\s*public/i.test(header)) {
      fail(
        `SECURITY VIOLATION: SECURITY DEFINER function public.${fnName} missing SET search_path = public`
      );
    }
  }
}
if (secDefCount === 0) {
  fail("Expected SECURITY DEFINER helper/RPC functions, found 0");
} else {
  pass(
    `All ${secDefCount} SECURITY DEFINER functions pin SET search_path = public`
  );
}

// 4g. get_approved_student_sessions enforces status = 'approved'
const approvedRpcMatch = allMigrationsSql.match(
  /FUNCTION\s+public\.get_approved_student_sessions\(\)[\s\S]*?\$\$([\s\S]*?)\$\$/i
);
if (
  !approvedRpcMatch ||
  !/status\s*=\s*'approved'/i.test(approvedRpcMatch[1])
) {
  fail(
    "PRIVACY VIOLATION: get_approved_student_sessions() must enforce status = 'approved'"
  );
} else {
  pass("get_approved_student_sessions() enforces status = 'approved'");
}

// 4g-2. handle_new_auth_user() hard-codes role = 'parent' and ignores client role metadata
const authTriggerMatch = allMigrationsSql.match(
  /FUNCTION\s+public\.handle_new_auth_user\(\)[\s\S]*?\$\$([\s\S]*?)\$\$/i
);
if (!authTriggerMatch) {
  fail("Missing public.handle_new_auth_user() auth trigger function");
} else {
  const triggerBodyNoComments = authTriggerMatch[1].replace(/--.*$/gm, "");
  if (!/'parent'(?:::public\.user_role)?/i.test(triggerBodyNoComments)) {
    fail(
      "SECURITY VIOLATION: handle_new_auth_user() must hard-code 'parent' role"
    );
  } else if (/raw_user_meta_data\s*->>\s*'role'/i.test(triggerBodyNoComments)) {
    fail(
      "SECURITY VIOLATION: handle_new_auth_user() must NEVER read role from raw_user_meta_data"
    );
  } else {
    pass(
      "handle_new_auth_user() hard-codes 'parent' role and ignores client role metadata"
    );
  }
}

// 4h. Storage buckets (homework-uploads private, teacher-photos public, subject-images public)
const BUCKETS = [
  { id: "homework-uploads", isPublic: false },
  { id: "teacher-photos", isPublic: true },
  { id: "subject-images", isPublic: true },
];
for (const bucket of BUCKETS) {
  const bucketRe = new RegExp(
    `'${bucket.id}'\\s*,\\s*'${bucket.id}'\\s*,\\s*${bucket.isPublic ? "true" : "false"}\\s*,\\s*\\d+\\s*,\\s*ARRAY\\[`,
    "i"
  );
  if (!bucketRe.test(allMigrationsSql)) {
    fail(
      `Storage bucket '${bucket.id}' missing or misconfigured (expected public=${bucket.isPublic}, size limit, and MIME array)`
    );
  }
}
if (
  !/storage\.foldername\(name\)\)\[1\]\s*=\s*public\.current_student_id\(\)::text/i.test(
    allMigrationsSql
  )
) {
  fail(
    "homework-uploads storage policy missing per-student folder isolation via current_student_id()"
  );
} else {
  pass(
    "All 3 storage buckets configured with size/MIME limits and per-student folder isolation"
  );
}

// -----------------------------------------------------------------------------
// 5. Verify supabase/seed.sql contents
// -----------------------------------------------------------------------------
if (seedSql !== null) {
  const requiredDates = [
    "2027-07-12",
    "2027-07-16",
    "2027-07-19",
    "2027-07-23",
  ];
  for (const d of requiredDates) {
    if (!seedSql.includes(d))
      fail(`supabase/seed.sql missing expected camp date ${d}`);
  }
  if (/@(?:gmail|yahoo|outlook|hotmail|icloud)\.com/i.test(seedSql)) {
    fail(
      "PRIVACY VIOLATION: supabase/seed.sql appears to contain a real personal email domain"
    );
  }
  for (const divSlug of [
    "lower-elementary",
    "upper-elementary",
    "middle-school",
  ]) {
    if (!seedSql.includes(`'${divSlug}'`)) {
      fail(`supabase/seed.sql missing division slug '${divSlug}'`);
    }
  }
  pass(
    "supabase/seed.sql has valid July 12-23, 2027 dates, 3 divisions, and zero personal emails"
  );
}

// -----------------------------------------------------------------------------
// 6. Cross-check migrations against src/types/database.ts
// -----------------------------------------------------------------------------
if (databaseTs !== null) {
  for (const table of REQUIRED_TABLES) {
    if (!new RegExp(`\\b${table}\\s*:\\s*\\{`).test(databaseTs)) {
      fail(`src/types/database.ts missing table definition: ${table}`);
    }
  }
  for (const enumName of REQUIRED_ENUMS) {
    if (!new RegExp(`\\b${enumName}\\s*:`).test(databaseTs)) {
      fail(`src/types/database.ts missing enum definition: ${enumName}`);
    }
  }
  for (const viewName of REQUIRED_VIEWS) {
    if (!new RegExp(`\\b${viewName}\\s*:\\s*\\{`).test(databaseTs)) {
      fail(`src/types/database.ts missing view definition: ${viewName}`);
    }
  }
  for (const fnName of REQUIRED_FUNCTIONS) {
    if (!new RegExp(`\\b${fnName}\\s*:\\s*\\{`).test(databaseTs)) {
      fail(`src/types/database.ts missing function definition: ${fnName}`);
    }
  }
  if (/:\s*any\b|\bas\s+any\b/.test(databaseTs)) {
    fail("src/types/database.ts contains forbidden `any` type");
  }
  pass(
    `src/types/database.ts cross-checked: ${REQUIRED_TABLES.length} tables, ${REQUIRED_ENUMS.length} enums, ${REQUIRED_VIEWS.length} views, ${REQUIRED_FUNCTIONS.length} functions`
  );
}

// -----------------------------------------------------------------------------
// Output summary
// -----------------------------------------------------------------------------
for (const line of checks) {
  console.log(line);
}

if (errors.length > 0) {
  console.error("\nDatabase verification FAILED:");
  for (const err of errors) {
    console.error(`  ${err}`);
  }
  process.exit(1);
}

console.log(
  `\nAll ${checks.length} database & security verification checks passed.`
);
