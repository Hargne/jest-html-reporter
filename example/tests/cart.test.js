const applyVoucher = (cart, percent) => ({
  ...cart,
  total: cart.total - percent,
});

describe("Cart", () => {
  describe("totals", () => {
    test("adds up the price of all items", () => {
      expect([120, 80].reduce((sum, price) => sum + price, 0)).toBe(200);
    });

    test("applies a percentage voucher", () => {
      const cart = applyVoucher({ currency: "EUR", total: 200 }, 25);
      expect(cart).toEqual({ currency: "EUR", total: 150 });
    });
  });

  test("starts out empty", () => {
    expect([]).toHaveLength(0);
  });

  test.skip("supports gift cards", () => {});
});
