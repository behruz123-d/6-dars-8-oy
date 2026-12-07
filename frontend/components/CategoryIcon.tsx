import { Cpu, Laptop, LayoutGrid, Refrigerator, Smartphone, Tag, type LucideProps } from "lucide-react";

export default function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const n = name.toLowerCase();
  if (n === "barchasi") return <LayoutGrid {...props} />;
  if (n.includes("smartfon") || n.includes("telefon")) return <Smartphone {...props} />;
  if (n.includes("noutbuk") || n.includes("noutbook") || n.includes("laptop")) return <Laptop {...props} />;
  if (n.includes("maishiy")) return <Refrigerator {...props} />;
  if (n.includes("texnika")) return <Cpu {...props} />;
  return <Tag {...props} />;
}
