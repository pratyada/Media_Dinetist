export function getHexColors(size: number) {
  return [
    '#FF5733',
    '#FFC300',
    '#DAF7A6',
    '#8AF6FF',
    '#D4A5A5',
    '#FFD700',
    '#FF85A2',
    '#9F00FF',
    '#FF007F',
    '#00FFFF',
    '#FF1493',
    '#FF69B4',
    '#F0E68C',
    '#00FF00',
    '#7FFF00',
    '#FFA500',
    '#FF4500',
    '#32CD32',
    '#FF00FF',
    '#66CDAA',
    '#00FA9A',
    '#FF6347',
    '#1E90FF',
    '#9400D3',
    '#8A2BE2',
    '#0000FF',
    '#FF0000',
    '#FFFF00',
    '#00FF7F',
    '#20B2AA',
    '#FFA07A',
    '#FFDAB9',
    '#FFE4B5',
    '#FFC0CB',
    '#DDA0DD',
    '#FF00FF',
    '#FF7F50',
    '#FF4500',
    '#FF8C00',
    '#FF1493',
    '#FF00FF',
    '#800080',
    '#8A2BE2',
    '#4B0082',
    '#FFFF00',
    '#00FF00',
    '#32CD32',
    '#00FFFF',
    '#87CEEB',
    '#0000FF',
  ].slice(0, size);
}

export function addTax({
  amount,
  taxPercent,
}: {
  amount?: number;
  taxPercent?: number;
}) {
  return roundAmount((amount ?? 0) * (1 + (taxPercent ?? 0)));
}

export function roundAmount(amount: number) {
  return +(+amount).toFixed(2);
}

export function add(amounts: number[]) {
  return roundAmount(amounts.reduce((prev, curr) => prev + curr, 0));
}

export const calculateAmountDue = ({
  expenses,
  payment,
  commission,
}: {
  expenses: number[];
  payment: number[];
  commission?: number;
}) => {
  return Math.round(
    roundAmount(
      expenses.reduce((prev, curr) => prev + curr, 0) -
        payment.reduce((prev, curr) => prev + curr, 0) -
        (commission ?? 0),
    ),
  );
};
