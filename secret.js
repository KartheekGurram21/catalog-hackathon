const fs = require('fs');

function decodeBase(valueStr, base) {
  const digits = "0123456789abcdefghijklmnopqrstuvwxyz";
  let result = 0n;
  for (let ch of valueStr.toLowerCase()) {
    const digit = BigInt(digits.indexOf(ch));
    result = result * BigInt(base) + digit;
  }
  return result;
}

function lagrangeInterpolation(shares) {
  let secretNumerator = 0n;
  let secretDenominator = 1n;

  for (let i = 0; i < shares.length; i++) {
    const [xi, yi] = shares[i];
    let numerator = yi;
    let denominator = 1n;

    for (let j = 0; j < shares.length; j++) {
      if (i === j) continue;
      const [xj] = shares[j];
      numerator *= xj;
      denominator *= (xj - xi);
    }

    secretNumerator = secretNumerator * denominator + numerator * secretDenominator;
    secretDenominator *= denominator;
  }

  return secretNumerator / secretDenominator;
}

const rawData = fs.readFileSync('test2.json', 'utf-8');
const data = JSON.parse(rawData);

const k = data.keys.k;
const allShares = [];

for (const [key, obj] of Object.entries(data)) {
  if (key === "keys") continue;
  const x = BigInt(key);
  const base = parseInt(obj.base);
  const y = decodeBase(obj.value, base);
  allShares.push([x, y]);
}

const selectedShares = allShares.slice(0, k);
const secret = lagrangeInterpolation(selectedShares);

console.log("Secret (c) =", secret.toString());
