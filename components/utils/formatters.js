/**
 * formatThousands
 * Formats a numeric value with thousand separators and a fixed decimal places.
 * Returns an empty string for null/undefined/NaN values.
 *
 * Usage on a DevExtreme Column:
 *   <Column dataField="amount" customizeText={customizeAmount} />
 *   <Column dataField="price"  customizeText={customizePrice}  />
 */

/**
 * Core formatter — call directly when you need a string.
 * @param {number|string|null} value
 * @param {number} decimals  — decimal places (default 2)
 * @returns {string}
 */
export function formatThousands(value, decimals = 2) {
  const num = Number(value);
  if (value === null || value === undefined || value === "" || isNaN(num)) return "";
  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * DevExtreme Column customizeText callback — 2 decimal places.
 * Pass directly to the customizeText prop.
 *
 * Example:
 *   import { customizeAmount } from "@/components/utils/formatters";
 *   <Column dataField="amount" customizeText={customizeAmount} />
 */
export function customizeAmount(cellInfo) {
  return formatThousands(cellInfo.value, 2);
}

/**
 * DevExtreme Column customizeText callback — 4 decimal places (for prices/rates).
 *
 * Example:
 *   import { customizePrice } from "@/components/utils/formatters";
 *   <Column dataField="price" customizeText={customizePrice} />
 */
export function customizePrice(cellInfo) {
  return formatThousands(cellInfo.value, 4);
}

/**
 * Factory — use when you need a custom decimal count inline.
 *
 * Example:
 *   <Column dataField="nmi" customizeText={makeAmountFormatter(6)} />
 */
export function makeAmountFormatter(decimals = 2) {
  return (cellInfo) => formatThousands(cellInfo.value, decimals);
}
