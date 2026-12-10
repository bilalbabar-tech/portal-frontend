export const getAvatarData = (name) => {
  const initials = name?.split(" ")
    .map(word => word[0])
    .join("")
    .toUpperCase();

  const color = stringToColor(name);

  return { initials, color };
}

function stringToColor(str) {
  let hash = 0;

  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  let color = "#";

  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += value.toString(16).padStart(2, "0");
  }

  return color;
}

export const formatDate = (value) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";
  return new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTime = (value) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return "—";
  return new Date(value).toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

export const toDateInputValue = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
};

export const toDateTimeLocalValue = (value) => {
  if (!value) return "";
  const pad = (n) => String(n).padStart(2, "0");
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const calcVolumetricWeight = (length, width, height, pieces) => {
  const L = Number(length) || 0;
  const W = Number(width) || 0;
  const H = Number(height) || 0;
  const P = Number(pieces) || 0;
  if (!L || !W || !H || !P) return 0;
  return Number(((L * W * H * P) / 6000).toFixed(2));
};