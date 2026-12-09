import { ConsultasView } from "@/components/views/ConsultasView";
import { createPageMetadata } from "@/lib/bogota-apartments/seo";

export const metadata = createPageMetadata({
  title: "Consultas del mercado inmobiliario de Bogotá",
  description: "Compara precios y avisos de venta y arriendo por localidad y barrio de Bogotá.",
  path: "/consultas",
});

export default function ConsultasPage() {
  return <ConsultasView />;
}
