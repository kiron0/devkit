type SqlTokenKind = "string" | "comment" | "word" | "number" | "punct"

interface SqlToken {
  kind: SqlTokenKind
  text: string
  upper: string
}

const TOKEN_RE =
  /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|\\'|[^'])*'?|"(?:""|[^"])*"?|`[^`]*`?|\$([A-Za-z_]*)\$[\s\S]*?\$\1\$|\[[A-Za-z_][\w ]*\]|[@:$#]?[\p{L}_][\p{L}\p{N}_$]*|[$:]\d+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|<=>|->>|#>>|::|:=|<>|!=|<=|>=|\|\||->|#>|@>|<@|[^\s]/gu

const KEYWORDS = new Set(
  `ADD ALL ALTER ANALYZE AND ANY AS ASC BEGIN BETWEEN BY CASCADE CASE CHECK COLLATE COLUMN COMMIT CONFLICT CONSTRAINT CREATE CROSS CURRENT DATABASE DEFAULT DELETE DESC DISTINCT DO DROP ELSE END ESCAPE EXCEPT EXISTS EXPLAIN FETCH FILTER FIRST FOLLOWING FOR FOREIGN FROM FULL FUNCTION GRANT GROUP HAVING IF ILIKE IN INDEX INNER INSERT INTERSECT INTERVAL INTO IS JOIN KEY LAST LATERAL LEFT LIKE LIMIT MATERIALIZED NATURAL NEXT NOT NOTHING NULL NULLS OF OFFSET ON ONLY OR ORDER OUTER OVER PARTITION PRECEDING PRIMARY RECURSIVE REFERENCES RENAME REPLACE RESTRICT RETURNING REVOKE RIGHT ROLLBACK ROW ROWS SELECT SET TABLE TEMPORARY THEN TO TRIGGER TRUNCATE UNBOUNDED UNION UNIQUE UPDATE USING VALUES VIEW WHEN WHERE WINDOW WITH`.split(
    " "
  )
)

const FUNCTIONS = new Set(
  `AVG CAST COALESCE CONCAT COUNT DATE_TRUNC DENSE_RANK EXTRACT GREATEST LAG LEAD LEAST LOWER MAX MIN NOW NULLIF RANK ROUND ROW_NUMBER SUBSTRING SUM TRIM UPPER`.split(
    " "
  )
)

const CLAUSES = [
  ["GROUP", "BY"],
  ["ORDER", "BY"],
  ["PARTITION", "BY"],
  ["INSERT", "INTO"],
  ["DELETE", "FROM"],
  ["UNION", "ALL"],
  ["ON", "CONFLICT"],
  ["SELECT"],
  ["FROM"],
  ["WHERE"],
  ["HAVING"],
  ["LIMIT"],
  ["OFFSET"],
  ["VALUES"],
  ["SET"],
  ["UPDATE"],
  ["RETURNING"],
  ["UNION"],
  ["EXCEPT"],
  ["INTERSECT"],
  ["WINDOW"],
  ["WITH"],
  ["FETCH"],
]

const JOIN_WORDS = new Set([
  "LEFT",
  "RIGHT",
  "INNER",
  "FULL",
  "CROSS",
  "NATURAL",
  "JOIN",
  "OUTER",
  "LATERAL",
])

export interface SqlFormatOptions {
  indent?: string
  uppercase?: boolean
}

function tokenize(sql: string): SqlToken[] {
  return Array.from(sql.matchAll(TOKEN_RE), ([text]) => ({
    kind: /^(--|\/\*)/.test(text)
      ? "comment"
      : /^['"`]|^\$\w*\$|^\[[A-Za-z_]/.test(text)
        ? "string"
        : /^[@:$#]?[\p{L}_]/u.test(text)
          ? "word"
          : /^\d/.test(text)
            ? "number"
            : "punct",
    text: text.trimEnd(),
    upper: text.toUpperCase(),
  }))
}

export function formatSql(sql: string, options: SqlFormatOptions = {}): string {
  const indent = options.indent ?? "  "
  const uppercase = options.uppercase ?? true
  const tokens = tokenize(sql)
  const lines: string[] = []
  const stack: Array<{
    subquery: boolean
    base: number
    columns?: boolean
  }> = []
  let base = 0
  let line = ""
  let level = 0
  let prev = null as SqlToken | null
  let betweenPending = false
  let clause = ""
  let caseDepth = 0

  const newline = (nextLevel: number) => {
    if (line.trim()) lines.push(indent.repeat(level) + line.trim())
    line = ""
    level = nextLevel
  }
  const isKeyword = (token: SqlToken) =>
    token.kind === "word" && KEYWORDS.has(token.upper)
  const render = (token: SqlToken, next?: SqlToken) => {
    const isFunction =
      token.kind === "word" && FUNCTIONS.has(token.upper) && next?.text === "("
    return uppercase &&
      prev?.text !== "." &&
      next?.text !== "." &&
      (isKeyword(token) || isFunction)
      ? token.upper
      : token.text
  }
  const write = (token: SqlToken, next?: SqlToken) => {
    const text = render(token, next)
    const glued =
      !line ||
      !prev ||
      [",", ";", ")", ".", "::"].includes(token.text) ||
      ["(", ".", "::"].includes(prev.text) ||
      (token.text === "(" &&
        prev.kind === "word" &&
        (!KEYWORDS.has(prev.upper) ||
          ["LEFT", "RIGHT", "REPLACE", "IF"].includes(prev.upper)) &&
        clause !== "INSERT INTO")
    line += glued ? text : ` ${text}`
    prev = token
  }
  const inFunction = () => stack.length > 0 && !stack[stack.length - 1].subquery

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const next = tokens[i + 1]

    if (token.kind === "comment") {
      if (token.text.startsWith("--")) {
        line += line ? ` ${token.text}` : token.text
        newline(level)
      } else {
        write(token)
      }
      continue
    }

    if (
      token.text === "(" &&
      stack.length === 0 &&
      /^CREATE (?:TEMPORARY )?TABLE\b/i.test(line)
    ) {
      line += " ("
      prev = token
      stack.push({ subquery: false, base, columns: true })
      newline(level + 1)
      continue
    }
    if (token.text === "(") {
      const subquery = next?.upper === "SELECT" || next?.upper === "WITH"
      write(token)
      stack.push({ subquery, base })
      if (subquery) {
        base = level + 1
        newline(base)
      }
      continue
    }
    if (token.text === ")") {
      const scope = stack.pop()
      if (scope?.columns) newline(level - 1)
      if (scope?.subquery) {
        newline(base - 1)
        base = scope.base
      }
      write(token)
      continue
    }
    if (token.text === "," && stack[stack.length - 1]?.columns) {
      write(token)
      newline(level)
      continue
    }
    if (token.text === ";") {
      write(token)
      newline(0)
      if (next) lines.push("")
      base = 0
      stack.length = 0
      clause = ""
      prev = null
      continue
    }

    if (token.kind === "word" && prev?.text !== "." && !inFunction()) {
      const match = CLAUSES.find((words) =>
        words.every((word, k) => tokens[i + k]?.upper === word)
      )
      const isUpsertUpdate = token.upper === "UPDATE" && prev?.upper === "DO"
      const isLockingUpdate = token.upper === "UPDATE" && prev?.upper === "FOR"
      if (match && !isUpsertUpdate && !isLockingUpdate) {
        newline(base)
        clause = match.join(" ")
        for (let k = 0; k < match.length; k++) {
          write(tokens[i + k], tokens[i + k + 1])
        }
        i += match.length - 1
        betweenPending = false
        continue
      }
      const startsJoin =
        JOIN_WORDS.has(token.upper) &&
        !JOIN_WORDS.has(prev?.upper ?? "") &&
        next?.text !== "("
      if (startsJoin) {
        newline(base + 1)
        clause = "JOIN"
        write(token)
        continue
      }
      if (token.upper === "CASE") caseDepth++
      if (token.upper === "END" && caseDepth > 0) caseDepth--
      if (token.upper === "BETWEEN") betweenPending = true
      if (token.upper === "AND" || token.upper === "OR") {
        if (token.upper === "AND" && betweenPending) {
          betweenPending = false
        } else if (["WHERE", "HAVING"].includes(clause) && caseDepth === 0) {
          newline(base + 1)
        }
      }
    }
    write(token, next)
  }
  newline(0)
  return lines.join("\n")
}
