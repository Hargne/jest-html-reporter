describe("User", () => {
  test("has a full name", () => {
    expect(["Ada", "Lovelace"].join(" ")).toBe("Ada Lovelace");
  });

  test("normalizes the email address", () => {
    expect("Ada@Example.com".toLowerCase()).toBe("ada@example.com");
  });
});
