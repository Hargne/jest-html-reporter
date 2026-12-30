<p align="center">
	<p align="center">📜</p>
	<h3 align="center">jest-html-reporter</h3>
	<p align="center">
		A <a href="https://github.com/facebook/jest">Jest</a> test results processor for generating a summary in HTML.
		<br />
		<br />
		<img src="https://img.shields.io/npm/v/jest-html-reporter?style=flat-square">
		<img src="https://img.shields.io/node/v/jest-html-reporter?style=flat-square">
		<img src="https://img.shields.io/npm/dm/jest-html-reporter?style=flat-square">
		<br />
		<br />
		<small>Inspired by <a href="https://github.com/matthias-schuetz/karma-htmlfile-reporter">karma-htmlfile-reporter</a></small>
		<br />
		<br />
	</p>
</p>

- **One self-contained HTML file** by default, with the styles included. Easy to share or store as a build artifact.
- **Works with Jest 19–30.**
- **Make it your own** with custom CSS, a dark theme or your own HTML boilerplate.
- **Configurable through environment variables**, which is handy in CI.

| Light theme | Dark theme |
| --- | --- |
| [![Report in the light theme](example/screenshots/light.png)](https://hargne.github.io/jest-html-reporter/example/) | [![Report in the dark theme](example/screenshots/dark.png)](https://hargne.github.io/jest-html-reporter/example/dark.html) |

A failed test shows the error and where it happened in your code:

![A failed test with its error message](example/screenshots/failed-test.png)

**See it live:** [light theme](https://hargne.github.io/jest-html-reporter/example/) · [dark theme](https://hargne.github.io/jest-html-reporter/example/dark.html)

## Quick start

Install the package:

```bash
npm install jest-html-reporter --save-dev
# or
yarn add jest-html-reporter --dev
```

Add it to your Jest config (`jest.config.json`):

```json
{
	"reporters": [
		"default",
		["jest-html-reporter", {
			"pageTitle": "Test Report",
			"includeFailureMsg": true
		}]
	]
}
```

The next time you run Jest, the report is saved as `test-report.html` in the folder you ran it from.

Error messages are left out of the report unless `includeFailureMsg` is enabled. See [all options](#-configuration-options-all-optional) below.

### Using it as a test results processor

You can also generate the report after Jest has finished, instead of running it as a reporter. This is the only way to use it with Jest 19:

```json
{
	"testResultsProcessor": "jest-html-reporter"
}
```

In this mode, options can't be set in the Jest config. Put them in a file named `jesthtmlreporter.config.json` in the root folder:

```json
{
	"pageTitle": "Test Report",
	"includeFailureMsg": true
}
```

or under a `"jest-html-reporter"` key in `package.json`:

```json
{
	"jest-html-reporter": {
		"pageTitle": "Test Report",
		"includeFailureMsg": true
	}
}
```

## 📌 Configuration Options (All Optional)

| Option                              | Type                                       | Default               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`additionalInformation`**         | `Array<{ label: string; value: string; }>` | `null`                | A list of additional information to be added to the top of the report.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **`append`**                        | `boolean`                                  | `false`               | Append test results to an existing report.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **`boilerplate`**                   | `string`                                   | `null`                | Path to an HTML boilerplate file. The `{jesthtmlreporter-content}` variable will be replaced with test results.                                                                                                                                                                                                                                                                                                                                                                                                                |
| **`collapseSuitesByDefault`** | `boolean` | `undefined` | By default, failing test suites are open and all others are collapsed. Set to `true` to collapse all suites, or `false` to open all of them. |
| **`customScriptPath`**              | `string`                                   | `null`                | Path to an external script file injected into the report.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **`dateFormat`**                    | `string`                                   | `yyyy-mm-dd HH:MM:ss` | Date format for timestamps. See the [available formats](https://github.com/felixge/node-dateformat#mask-options).                                                                                                                                                                                                                                                                                                                                                                                          |
| **`executionTimeWarningThreshold`** | `number`                                   | `5`                   | Warn if a test suite exceeds this execution time (in seconds).                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **`hideConsoleLogOrigin`**          | `boolean`                                  | `false`               | Hide `console.log` origin (stack trace) in the report (**requires** `--verbose=false`).                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **`includeConsoleLog`**             | `boolean`                                  | `false`               | Include `console.log` outputs in the report (**requires** `--verbose=false`).                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **`includeFailureMsg`**             | `boolean`                                  | `false`               | Show detailed error messages for failed tests.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **`includeStackTrace`**             | `boolean`                                  | `true`                | Show stack traces for failed tests.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **`includeSuiteFailure`**           | `boolean`                                  | `false`               | Show detailed errors for entire failed test suites.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **`includeObsoleteSnapshots`**      | `boolean`                                  | `false`               | Show obsolete snapshot names.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **`logo`**                          | `string`                                   | `null`                | Path to an image file to display in the report header.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **`outputPath`**                    | `string`                                   | `./test-report.html`  | Full path for the output report file (**must end in `.html`**).                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **`pageTitle`**                     | `string`                                   | `"Test Report"`       | Title of the document and top-level heading.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **`sort`**                          | `string`                                   | `null`                | Sort test results by a specific method. Available values:<br> ➤ **`status`** → Sorts by test status (**pending → failed → passed**).<br> ➤ **`status:{custom-order}`** → Custom status order (e.g., `"status:failed,passed,pending"`).<br> ➤ **`executionasc`** → Sorts by execution time **ascending**.<br> ➤ **`executiondesc`** → Sorts by execution time **descending**.<br> ➤ **`titleasc`** → Sorts by suite filename/test name **ascending**.<br> ➤ **`titledesc`** → Sorts by suite filename/test name **descending**. |
| **`statusIgnoreFilter`**            | `string`                                   | `null`                | **Comma-separated** list of statuses to exclude: `"passed"`, `"pending"`, `"failed"`.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **`styleOverridePath`**             | `string`                                   | `null`                | Path to a CSS file to override default styles.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **`useCssFile`**                    | `boolean`                                  | `false`               | Link to the CSS file instead of inlining styles.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **`theme`**                         | `string`                                   | `defaultTheme`        | Theme that you are able to set to report (defaultTheme or darkTheme)                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Continuous Integration

All the configuration options provided in the table above are available via environment variables and follows the pattern of snake case in uppercase prepended with `JEST_HTML_REPORTER_`

**Example:** `customScriptPath` -> `JEST_HTML_REPORTER_CUSTOM_SCRIPT_PATH`

**\*NOTE:** Environment variables will take precedence over configurations set in jesthtmlreporter.config.json and package.json\*

### GitHub Actions

This workflow runs your tests and uploads the report as an artifact. `if: always()` makes sure that the report is uploaded when tests fail, which is when you need it the most.

```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
      - run: npm ci
      - run: npx jest
        env:
          JEST_HTML_REPORTER_PAGE_TITLE: Test Report (${{ github.ref_name }})
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: test-report
          path: test-report.html
```

### Naming the report after the current branch

Here is an example of dynamically naming your output file and test report title to match your current branch that one might see in a automated deployment pipeline before running their tests.

```bash
export BRANCH_NAME=`git symbolic-ref HEAD 2>/dev/null | cut -d"/" -f 3`
export JEST_HTML_REPORTER_OUTPUT_PATH=/home/username/jest-test-output/test-reports/"$BRANCH_NAME".html
export JEST_HTML_REPORTER_PAGE_TITLE="$BRANCH_NAME"\ Test\ Report
```
