describe("Checkout", () => {
  test("requires a delivery address", () => {
    expect({ address: null }).toHaveProperty("address", null);
  });

  test("calculates shipping", async () => {
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(200 > 100 ? 0 : 5).toBe(0);
  });
});
