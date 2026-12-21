// "Giỏ hàng" đơn giản: nhớ tour người dùng chọn gần nhất để quay lại trang đặt tour
export const getCartTourId = () => localStorage.getItem('cartTourId');
export const setCartTourId = (id) => {
  localStorage.setItem('cartTourId', String(id));
  window.dispatchEvent(new Event('cart:changed'));
};
