const fs = require('fs');

let content = fs.readFileSync('src/views/Onboarding.tsx', 'utf8');

// Fix 1: Add Fragment to return statement
content = content.replace(
  "return (\n    {!loaderFinished",
  "return (\n    <>\n      {!loaderFinished"
);

content = content.replace(
  "    </div>\n  );\n}\n",
  "    </div>\n    </>\n  );\n}\n"
);

// Fix 2: Fix the mismatched motion.div for the "AI Powered" text
content = content.replace(
  /<motion\.div([^>]*)>([\s\S]*?)AI Powered([^<]*)<span([^>]*)>•<\/span> Career Ready\n\s*<\/div>/,
  '<motion.div$1>$2AI Powered$3<span$4>•</span> Career Ready\n            </motion.div>'
);

// Fix 3: Fix the extra closing tags for Social Proof Avatars
content = content.replace(
  /<p className="text-xs font-medium text-text-secondary">Loved by <strong className="text-white">10K\+<\/strong> users worldwide<\/p>\n\s*<\/div>\n\s*<\/motion\.div>/,
  '<p className="text-xs font-medium text-text-secondary">Loved by <strong className="text-white">10K+</strong> users worldwide</p>\n          </motion.div>'
);

// Write it back
fs.writeFileSync('src/views/Onboarding.tsx', content);
console.log("Fixed Onboarding.tsx");
