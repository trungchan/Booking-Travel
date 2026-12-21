// Design tokens (xem canvas "Booking Travel – Redesign FE")
export const colors = {
  primary: '#0B63CE',
  primaryDark: '#084C9E',
  sale: '#C2410C',
  navy: '#0E2A47',
  text: '#0F1E33',
  textSecondary: '#5B6B80',
  textMuted: '#8391A3',
  bg: '#F6F8FB',
  border: '#E3E8EF',
  borderInput: '#D5DCE6',
  star: '#F59E0B',
};

export const antdTheme = {
  token: {
    colorPrimary: colors.primary,
    colorText: colors.text,
    colorTextSecondary: colors.textSecondary,
    colorBorder: colors.borderInput,
    colorBgLayout: colors.bg,
    fontFamily: "'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif",
    borderRadius: 10,
    controlHeight: 44,
    controlHeightLG: 48,
    fontSize: 15,
  },
  components: {
    Card: { borderRadiusLG: 14 },
    // Tab dạng nút (Trong nước / Nước ngoài, Đăng nhập / Đăng ký): mục đang chọn nền xanh, chữ trắng
    Segmented: {
      itemSelectedBg: colors.primary,
      itemSelectedColor: '#FFFFFF',
      itemColor: colors.textSecondary,
      itemHoverColor: colors.primary,
      itemHoverBg: '#E6F0FB',
      trackBg: '#EEF2F6',
    },
    Table: { headerBg: '#F8FAFC', headerColor: colors.textSecondary },
    Layout: { siderBg: colors.navy, headerBg: '#FFFFFF' },
    Menu: { darkItemBg: colors.navy, darkSubMenuItemBg: colors.navy, darkItemSelectedBg: colors.primary },
  },
};
