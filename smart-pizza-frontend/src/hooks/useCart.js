import { useDispatch, useSelector } from 'react-redux';
import { addItemLocal, removeItemLocal, updateQtyLocal, clearCart } from '../redux/slices/cartSlice';

export const useCart = () => {
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);

  return {
    items: cart.items,
    totalItems: cart.items.reduce((acc, item) => acc + item.quantity, 0),
    totalPrice: cart.items.reduce((acc, item) => acc + (item.price * item.quantity), 0),
    addItem: (item) => dispatch(addItemLocal({ menuItemId: item.id || item.menuItemId, ...item })),
    removeItem: (id) => dispatch(removeItemLocal(id)),
    updateItemQty: (id, qty) => dispatch(updateQtyLocal({ menuItemId: id, quantity: qty })),
    emptyCart: () => dispatch(clearCart()),
  };
};
