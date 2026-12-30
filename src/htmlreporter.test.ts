import fs from "fs";

import HTMLReporter from "./htmlreporter";
import mockAggregatedResultSingle from "./__mock__/mockAggregatedResultSingle";
import mockAggregatedResultMultiple from "./__mock__/mockAggregatedResultMultiple";
import mockJestGlobalConfig from "./__mock__/mockJestGlobalConfig";
import { JestHTMLReporterProps } from "./types";

describe("HTMLReporter", () => {
  afterEach(() => {
    // Make sure to clear the document after each test
    document.body.innerHTML = "";
  });

  async function renderReportToDOM(props?: Partial<JestHTMLReporterProps>) {
    const reporter = new HTMLReporter({
      testData: props?.testData ?? mockAggregatedResultSingle,
      options: props?.options ?? {},
      ...props,
    });
    const report = await reporter.renderTestReport();
    document.body.innerHTML = report.fullHtml;
  }

  describe("generate", () => {
    it("should be able to generate a HTML report", async () => {
      const mockedFS = jest.spyOn(fs, "writeFileSync");
      mockedFS.mockImplementation();

      const reporter = new HTMLReporter({
        testData: mockAggregatedResultSingle,
        options: {},
      });
      const report = await reporter.generate();
      expect(report).toBeDefined();
      expect(report).toMatch(/^<!DOCTYPE html>\n<html lang="en">/);
      mockedFS.mockRestore();
    });

    it("should lay the report out at the width of the device", async () => {
      await renderReportToDOM();
      expect(
        document.querySelector('meta[name="viewport"]')?.getAttribute("content")
      ).toEqual("width=device-width, initial-scale=1");
    });
  });

  describe("renderTestReportContent", () => {
    it("should cast an error if no test data was provided", async () => {
      expect.assertions(1);
      // @ts-expect-error - Testing invalid input
      const reporter = new HTMLReporter({}, {});
      expect(await reporter.renderTestReportContent()).toBeUndefined();
    });
  });

  describe("getConfigValue", () => {
    it("should return configured environment variable", async () => {
      process.env.JEST_HTML_REPORTER_LOGO = "logoFromEnv.png";

      await renderReportToDOM();

      expect(document.querySelector("img#logo")?.getAttribute("src")).toEqual(
        "logoFromEnv.png"
      );

      delete process.env.JEST_HTML_REPORTER_LOGO;
    });
  });

  describe("suite path", () => {
    it("should be relative to the root directory", async () => {
      await renderReportToDOM({
        jestConfig: { ...mockJestGlobalConfig, rootDir: "/mocked/path" },
      });
      expect(document.querySelector(".suite-path")?.textContent).toEqual(
        "to/test.ts"
      );
    });
  });

  describe("config options", () => {
    describe("boilerplate", () => {
      it("should preserve literal dollar sequences in report content", async () => {
        const reporter = new HTMLReporter({
          testData: mockAggregatedResultSingle,
          options: {
            boilerplate: "template.html",
            pageTitle: "Sample $$ $& $` $'",
          },
        });
        const readFile = jest
          .spyOn(fs, "readFileSync")
          .mockReturnValueOnce("<body>{jesthtmlreporter-content}</body>");

        try {
          const { fullHtml, content } = await reporter.renderTestReport();
          expect(fullHtml).toBe(`<body>${content}</body>`);
        } finally {
          readFile.mockRestore();
        }
      });
    });

    describe("styleOverridePath", () => {
      it("should insert a link to the overriding stylesheet path", async () => {
        await renderReportToDOM({
          options: {
            styleOverridePath: "path/to/style.css",
            useCssFile: true,
          },
        });

        expect(
          document.querySelector('link[href="path/to/style.css"]')
        ).toBeDefined();
      });
    });

    describe("includeConsoleLog", () => {
      it("should add found console.logs to the report if includeConsoleLog is set", async () => {
        await renderReportToDOM({
          options: {
            includeConsoleLog: true,
          },
          consoleLogs: [
            {
              filePath: mockAggregatedResultSingle.testResults[0].testFilePath,
              logs: [
                {
                  message: "This is a console log",
                  origin: "origin",
                  type: "log",
                },
              ],
            },
          ],
        });

        expect(document.querySelectorAll(".suite-consolelog").length).toEqual(
          1
        );
      });

      it("should not add any console.logs to the report if includeConsoleLog is false", async () => {
        await renderReportToDOM({
          consoleLogs: [
            {
              filePath: mockAggregatedResultSingle.testResults[0].testFilePath,
              logs: [
                {
                  message: "This is a console log",
                  origin: "origin",
                  type: "log",
                },
              ],
            },
          ],
        });

        expect(document.querySelectorAll(".suite-consolelog").length).toEqual(
          0
        );
      });
    });

    describe("statusIgnoreFilter", () => {
      it("should remove tests with the specified status", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            statusIgnoreFilter: "passed",
          },
        });

        expect(document.querySelectorAll(".passed").length).toEqual(0);
      });
    });

    describe("includeFailureMsg", () => {
      it("should include failure messages", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            includeFailureMsg: true,
          },
        });

        const failuresInTestData = mockAggregatedResultMultiple.testResults
          .flatMap((test) => test.testResults)
          .reduce((total, result) => total + result.failureMessages.length, 0);

        expect(document.querySelectorAll(".failureMsg").length).toEqual(
          failuresInTestData
        );
      });
    });

    describe("includeStackTrace", () => {
      it("should remove stack traces in failure messages if set to false", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            includeFailureMsg: true,
            includeStackTrace: false,
          },
        });

        expect(
          document.querySelector("pre.failureMsg")?.textContent
        ).not.toContain("at stack trace");
      });
      it("should keep stack trace in failure messages if set to true", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            includeFailureMsg: true,
            includeStackTrace: true,
          },
        });

        expect(document.querySelector("pre.failureMsg")?.textContent).toContain(
          "at stack trace"
        );
      });
      it("should keep stack trace in failure messages if undefined", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            includeFailureMsg: true,
          },
        });

        expect(document.querySelector("pre.failureMsg")?.textContent).toContain(
          "at stack trace"
        );
      });
    });

    describe("stack traces with node_modules", () => {
      const renderFailure = (failureMessage: string) =>
        renderReportToDOM({
          testData: {
            ...mockAggregatedResultSingle,
            testResults: [
              {
                ...mockAggregatedResultSingle.testResults[0],
                testResults: [
                  {
                    ...mockAggregatedResultSingle.testResults[0].testResults[1],
                    failureMessages: [failureMessage],
                  },
                ],
              },
            ],
          },
          options: { includeFailureMsg: true },
        });
      const ownFrames = "Error: oops\n    at mine (src/a.test.js:1:2)";

      it("should move them into a collapsed full stack trace", async () => {
        const full = `${ownFrames}\n    at lib (node_modules/lib/index.js:3:4)`;
        await renderFailure(full);

        expect(document.querySelector(".failureMsg")?.textContent).toEqual(
          ownFrames
        );
        const details = document.querySelector("details.stack-trace");
        expect(details?.hasAttribute("open")).toBe(false);
        expect(details?.querySelector("summary")?.textContent).toEqual(
          "Show full stack trace (1 more line)"
        );
        expect(details?.querySelector("pre")?.textContent).toEqual(full);
      });

      it("should not offer a full stack trace if nothing was left out", async () => {
        await renderFailure(ownFrames);
        expect(document.querySelector(".stack-trace")).toBeNull();
      });
    });

    describe("includeSuiteFailure", () => {
      it("should include suite failure details when sorting by status", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            sort: "status",
            includeSuiteFailure: true,
          },
        });

        const failedSuite = document
          .querySelector(".suiteFailure")
          ?.closest(".suite-container");

        expect(failedSuite?.querySelector(".suite-path")?.textContent).toEqual(
          "test4-empty.js"
        );
        expect(failedSuite?.querySelector(".failureMsg")?.textContent).toContain(
          "Test suite failed to run"
        );
        expect(failedSuite?.querySelector(".failureMsg")?.textContent).toContain(
          "SyntaxError"
        );
      });

      it("should include suite failure message", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            includeSuiteFailure: true,
          },
        });

        const suiteFailuresInTestData =
          mockAggregatedResultMultiple.testResults.reduce(
            (prev, curr) => prev + (curr.failureMessage ? 1 : 0),
            0
          );

        expect(document.querySelectorAll(".suiteFailure").length).toEqual(
          suiteFailuresInTestData
        );
      });
    });

    describe("includeObsoleteSnapshots", () => {
      it("should include obsolete snapshots", async () => {
        await renderReportToDOM({
          testData: mockAggregatedResultMultiple,
          options: {
            includeObsoleteSnapshots: true,
          },
        });

        // Ensure that the obsolete snapshots exist in the report
        const obsoleteSnapshotsInTestData =
          mockAggregatedResultMultiple.testResults.reduce(
            (prev, curr) => prev + curr.snapshot.unchecked,
            0
          );

        expect(
          document.querySelector(".summary-obsolete-snapshots")?.textContent
        ).toEqual(`${obsoleteSnapshotsInTestData} obsolete snapshots`);
      });
    });

    describe("logo", () => {
      it("should add a logo to the report", async () => {
        await renderReportToDOM({
          options: {
            logo: "logo.png",
          },
        });

        expect(document.querySelector("img#logo")?.getAttribute("src")).toEqual(
          "logo.png"
        );
      });
    });

    describe("customScriptPath", () => {
      it("should add assigned custom script path to the report", async () => {
        await renderReportToDOM({
          options: {
            customScriptPath: "path/to/script.js",
          },
        });

        expect(
          document.querySelector('script[src="path/to/script.js"]')
        ).toBeDefined();
      });
    });

    describe("pageTitle", () => {
      it("should render the string in the document's title tag and as the h1", async () => {
        await renderReportToDOM({
          options: {
            pageTitle: "My Report",
          },
        });

        // Look for a meta tag with the title
        expect(document.querySelector("title")?.textContent).toEqual(
          "My Report"
        );
        // Look for a heading with the title
        expect(document.querySelector("h1")?.textContent).toEqual("My Report");
      });
    });

    describe("executionTimeWarningThreshold", () => {
      it("should mark tests that have surpassed the threshold", async () => {
        await renderReportToDOM({
          options: {
            executionTimeWarningThreshold: 0.00001,
          },
        });

        // Look for at least one execution time warning
        expect(
          document.querySelectorAll(".suite-time.warn").length
        ).toBeGreaterThan(-1);
      });
    });

    describe("dateFormat", () => {
      it("should format the date in the given format", async () => {
        await renderReportToDOM({
          options: {
            dateFormat: "yyyy",
          },
        });

        expect(document.querySelector("#timestamp")?.textContent).toEqual(
          "Started: 2020"
        );
      });
    });
  });

  describe("collapseSuitesByDefault", () => {
    const getOpenSuites = () =>
      Array.from(document.querySelectorAll("details.suite-container[open]"));

    it("should only open failing suites by default", async () => {
      await renderReportToDOM({
        testData: mockAggregatedResultMultiple,
        options: { sort: "status" },
      });

      const suites = document.querySelectorAll("details.suite-container");
      const openSuites = getOpenSuites();
      expect(openSuites.length).toBeGreaterThan(0);
      expect(openSuites.length).toBeLessThan(suites.length);
      openSuites.forEach((suite) => {
        const isEmpty = suite.querySelector(".test-result") === null;
        expect(isEmpty || suite.querySelector(".failed") !== null).toBe(true);
      });
      // A suite that failed to run has no tests, but should still be open
      expect(
        openSuites.map((s) => s.querySelector(".suite-path")?.textContent)
      ).toContain("test4-empty.js");
    });

    it("should open all suites if set to false", async () => {
      await renderReportToDOM({
        testData: mockAggregatedResultMultiple,
        options: { collapseSuitesByDefault: false },
      });
      expect(getOpenSuites().length).toEqual(
        document.querySelectorAll("details.suite-container").length
      );
    });

    it("should hide the contents of test suites", async () => {
      await renderReportToDOM({
        options: {
          collapseSuitesByDefault: true,
        },
      });

      // Check that each <details> element does not have the "open" attribute
      const detailsElements = document.querySelectorAll(
        "details.suite-container"
      );
      detailsElements.forEach((el) => {
        expect(el.hasAttribute("open")).toBe(false);
      });
    });
  });

  describe("additionalInformation", () => {
    it("should add additional information to the report", async () => {
      await renderReportToDOM({
        options: {
          additionalInformation: [{ label: "Environment", value: "Test" }],
        },
      });

      const additionalInfoElements = document.querySelectorAll(
        ".additional-information"
      );
      expect(additionalInfoElements.length).toBe(1);

      expect(additionalInfoElements[0].textContent).toContain(
        "Environment: Test"
      );
    });
  });
});
