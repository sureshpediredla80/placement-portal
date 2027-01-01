const toValidPackage = (value) => {
  if (value === null || value === undefined || value === "") return null;

  const packageValue = Number(value);
  return Number.isFinite(packageValue) && packageValue > 0 ? packageValue : null;
};

const formatLpa = (value) =>
  `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value)} LPA`;

export const formatCompanyPackage = ({ minimumPackage, maximumPackage }) => {
  const minimum = toValidPackage(minimumPackage);
  const maximum = toValidPackage(maximumPackage);

  if (minimum !== null && maximum !== null) {
    return minimum === maximum
      ? formatLpa(minimum)
      : `${formatLpa(minimum)} - ${formatLpa(maximum)}`;
  }

  if (minimum !== null || maximum !== null) {
    return formatLpa(minimum ?? maximum);
  }

  return "Package not announced";
};
