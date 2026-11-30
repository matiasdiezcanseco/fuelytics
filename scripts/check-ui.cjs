const { readFileSync } = require("node:fs");
const ts = require("typescript");

const hexColor = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})\b/i;
const useTouchable = "Use Touchable from src/components/ui instead of React Native Pressable.";

for (const file of ts.sys.readDirectory("src", [".js", ".jsx", ".ts", ".tsx"])) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const checkColors = file.startsWith("src/app/") ||
    (file.startsWith("src/components/") && !file.startsWith("src/components/ui/"));
  const nativeNamespaces = new Set();

  function report(node, message) {
    const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
    console.error(`${file}:${line + 1}:${character + 1}: ${message}`);
    process.exitCode = 1;
  }

  function visit(node) {
    if (checkColors && (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node))) {
      const color = node.text.match(hexColor)?.[0];
      if (color) report(node, `Use a design-system component or token instead of ${color}.`);
    }
    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) &&
      nativeNamespaces.has(node.expression.text) && node.name.text === "Pressable") {
      report(node, useTouchable);
    }
    ts.forEachChild(node, visit);
  }

  // Touchable is the adapter that owns direct access to the native primitive.
  if (file !== "src/components/ui/touchable.tsx") {
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || statement.moduleSpecifier.text !== "react-native") continue;
      const clause = statement.importClause;
      const bindings = clause?.namedBindings;
      if (clause?.isTypeOnly || !bindings) continue;

      if (ts.isNamespaceImport(bindings)) {
        nativeNamespaces.add(bindings.name.text);
      } else {
        for (const specifier of bindings.elements) {
          if (!specifier.isTypeOnly && (specifier.propertyName ?? specifier.name).text === "Pressable") {
            report(specifier, useTouchable);
          }
        }
      }
    }
  }

  visit(source);
}
