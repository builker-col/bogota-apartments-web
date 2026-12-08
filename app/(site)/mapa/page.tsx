import { MapaView } from "@/components/views/MapaView";
import { createPageMetadata } from "@/lib/bogota-apartments/seo";

export const metadata = createPageMetadata({
  title: "Mapa del Mercado Inmobiliario en Bogotá",
  description:
    "Mapa de datos abiertos inmobiliarios de Bogotá con tecnología de Inmodata.",
  path: "/mapa",
});

export default function MapaPage() {
  return <MapaView />;
}
