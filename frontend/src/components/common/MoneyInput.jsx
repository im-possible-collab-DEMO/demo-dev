// 1,000 단위로 쉼표가 찍히는 금액 입력칸. value: 숫자
const MAX_AMOUNT = 9999999999;

function MoneyInput({ value, onChange, className = '', ...props }) {
  return (
    <input
      {...props}
      className={`text-input ${className}`}
      inputMode="numeric"
      value={value ? value.toLocaleString() : ''}
      onChange={(e) => onChange(Math.min(MAX_AMOUNT, Number(e.target.value.replace(/\D/g, ''))))}
    />
  );
}

export default MoneyInput;
