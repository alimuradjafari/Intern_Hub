export default function AuthButton({
  children,
  type = "submit",
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className="flex h-12 w-full cursor-pointer
      items-center justify-center rounded-lg
      bg-[#2448d8] text-sm font-bold text-white
      shadow-[0_6px_16px_rgba(36,72,216,0.17)]
      transition-all duration-200
      hover:bg-[#1d3cbe]
      hover:shadow-[0_8px_20px_rgba(36,72,216,0.22)]
      active:scale-[0.99]
      disabled:cursor-not-allowed
      disabled:opacity-60
      lg:h-10.75 lg:text-[11px]"
      {...props}
    >
      {children}
    </button>
  );
}