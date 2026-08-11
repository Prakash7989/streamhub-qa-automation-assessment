module.exports = {
  default: {
    import: ["tests/support/**/*.ts", "tests/steps/**/*.ts"],
    paths: ["tests/features/**/*.feature"],
    format: ["progress", "json:artifacts/cucumber-report.json"],
    parallel: 1,
    publishQuiet: true
  }
};
