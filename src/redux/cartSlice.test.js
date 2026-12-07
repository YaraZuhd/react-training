import reducer, {
  addToCart,
  updateCartItems,
  deleteItem,
  cartFetch,
} from "./cartSlice";

const empty = () => reducer(undefined, { type: "@@init" });

describe("cartSlice reducers", () => {
  it("starts empty", () => {
    const state = empty();
    expect(state.cartItemsArray).toEqual([]);
    expect(state.cartTotalQuantity).toBe(0);
  });

  it("adds a new product with cartQuantity 1", () => {
    const state = reducer(empty(), addToCart({ id: 1, items: { id: 10, productId: 5, name: "Shirt" } }));
    expect(state.cartItemsArray).toHaveLength(1);
    expect(state.cartItemsArray[0]).toMatchObject({ productId: 5, cartQuantity: 1 });
  });

  it("increments cartQuantity when the same item is added again", () => {
    let state = reducer(empty(), addToCart({ id: 10, items: { id: 10, productId: 5 } }));
    state = reducer(state, addToCart({ id: 10, items: { id: 10, productId: 5 } }));
    expect(state.cartItemsArray).toHaveLength(1);
    expect(state.cartItemsArray[0].cartQuantity).toBe(2);
  });

  it("updates the quantity of an existing cart item", () => {
    const start = { ...empty(), cartItemsArray: [{ id: 10, productId: 5, quantity: 1 }] };
    const state = reducer(start, updateCartItems({ id: 10, updatedQuantity: 4 }));
    expect(state.cartItemsArray[0].quantity).toBe(4);
  });

  it("deletes an item by productId and keeps the others", () => {
    const start = {
      ...empty(),
      cartItemsArray: [{ id: 1, productId: 5 }, { id: 2, productId: 6 }],
    };
    const state = reducer(start, deleteItem(5));
    expect(state.cartItemsArray).toEqual([{ id: 2, productId: 6 }]);
  });
});

describe("cartSlice async lifecycle", () => {
  it("marks the cart as pending while fetching", () => {
    const state = reducer(empty(), { type: cartFetch.pending.type });
    expect(state.status).toBe("pending");
  });

  it("stores items, quantity and price from the API response", () => {
    const payload = { items: [{ id: 1 }], quantity: 3, price: 45 };
    const state = reducer(empty(), { type: cartFetch.fulfilled.type, payload });
    expect(state.cartItemsArray).toEqual([{ id: 1 }]);
    expect(state.cartTotalQuantity).toBe(3);
    expect(state.cartTotalAmount).toBe(45);
    expect(state.status).toBe("success");
  });

  it("marks the cart as rejected when the fetch fails", () => {
    const state = reducer(empty(), { type: cartFetch.rejected.type });
    expect(state.status).toBe("rejected");
  });
});
