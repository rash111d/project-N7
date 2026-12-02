// Эмодзи флагов в Windows не отображаются, поэтому используем картинки flagcdn.com
export default function Flag({ country, size = 40 }) {
  if (!country || !country.cca2) return null;
  return (
    <img
      className="flag"
      src={`https://flagcdn.com/w80/${country.cca2.toLowerCase()}.png`}
      alt=""
      width={size}
      loading="lazy"
    />
  );
}
