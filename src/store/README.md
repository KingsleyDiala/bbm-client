# Store Directory

Global state management using Jotai atoms and Context API.

## Structure

```
store/
├── checkout.ts              # Checkout state (Jotai atoms)
└── quick-cart/              # Shopping cart (Context + Reducer)
    ├── cart.context.tsx     # Cart context provider
    ├── cart.reducer.tsx     # Cart reducer logic
    ├── cart.utils.ts        # Cart helper functions
    └── generate-cart-product.ts
```

## Jotai Atoms (`checkout.ts`)

```typescript
import { atom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';

// Persisted to localStorage
export const checkoutDataAtom = atomWithStorage('checkout', {
  items: [],
  total: 0,
  discount: 0,
});

// Derived atom
export const cartTotalAtom = atom((get) => {
  const checkout = get(checkoutDataAtom);
  return checkout.items.reduce((sum, item) => sum + item.price, 0);
});
```

### Usage

```typescript
"use client";

import { useAtom, useAtomValue } from "jotai";
import { checkoutDataAtom, cartTotalAtom } from "@/store/checkout";

function Checkout() {
  const [checkout, setCheckout] = useAtom(checkoutDataAtom);
  const total = useAtomValue(cartTotalAtom);

  const addItem = (item) => {
    setCheckout(prev => ({
      ...prev,
      items: [...prev.items, item]
    }));
  };

  return (
    <div>
      <p>Total: {total}</p>
      <button onClick={() => addItem(newItem)}>Add Item</button>
    </div>
  );
}
```

## Cart Context (`quick-cart/`)

Context + Reducer pattern for complex state:

```typescript
// cart.context.tsx
"use client";

import { createContext, useContext, useReducer } from "react";
import { cartReducer, initialState } from "./cart.reducer";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
```

```typescript
// cart.reducer.tsx
export const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] };
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.payload),
      };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
};
```

### Usage

```typescript
"use client";

import { useCart } from "@/store/quick-cart/cart.context";

function CartButton() {
  const { state, dispatch } = useCart();

  const addItem = (item) => {
    dispatch({ type: "ADD_ITEM", payload: item });
  };

  return (
    <div>
      <span>Items: {state.items.length}</span>
      <button onClick={() => addItem(product)}>Add</button>
    </div>
  );
}
```

## When to Use What

| Use Case            | Solution               |
| ------------------- | ---------------------- |
| Simple global state | Jotai atom             |
| Persisted state     | `atomWithStorage`      |
| Complex state logic | Context + Reducer      |
| Derived values      | Derived atoms          |
| Server state        | React Query (not here) |
