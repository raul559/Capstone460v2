// Jest cannot parse CSS. Stylesheets imported for the web build (for example
// constants/theme.ts importing global.css) resolve to this empty module in tests.
module.exports = {};
