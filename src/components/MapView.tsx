import { MapContainer, TileLayer, LayersControl, CircleMarker, Popup } from 'react-leaflet';
import type { LatLngBoundsExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTranslation } from 'react-i18next';
import type { RawRow } from '../types/data';
import { useFormat, useValueLabel } from '../utils/format';
import { movementColor } from '../utils/movement';

interface Props {
  /** Pontos exibidos (já filtrados) */
  rows: RawRow[];
  /** Todos os pontos, usados só para enquadrar o mapa e não "pular" ao trocar o filtro */
  allRows: RawRow[];
}

function radiusFor(areaM2: number): number {
  return Math.min(11, 3 + Math.sqrt(areaM2) / 25);
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="leading-snug">
      <span className="text-slate-500">{label}: </span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}

export default function MapView({ rows, allRows }: Props) {
  const { t } = useTranslation();
  const { num } = useFormat();
  const tv = useValueLabel();

  const lats = allRows.map(r => r.latitude);
  const lngs = allRows.map(r => r.longitude);
  const bounds: LatLngBoundsExpression = [
    [Math.min(...lats), Math.min(...lngs)],
    [Math.max(...lats), Math.max(...lngs)],
  ];

  return (
    <MapContainer
      bounds={bounds}
      boundsOptions={{ padding: [24, 24] }}
      preferCanvas
      scrollWheelZoom={false}
      className="h-[420px] sm:h-[520px] w-full rounded-lg z-0"
    >
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name={t('map.street')}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name={t('map.satellite')}>
          <TileLayer
            attribution="Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
        </LayersControl.BaseLayer>
      </LayersControl>

      {rows.map(r => {
        const color = movementColor(r.tipoMovimento);
        return (
          <CircleMarker
            key={r.id}
            center={[r.latitude, r.longitude]}
            radius={radiusFor(r.area)}
            pathOptions={{ color: '#ffffff', weight: 1, fillColor: color, fillOpacity: 0.85 }}
          >
            <Popup>
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-slate-900 mb-1">
                  {t('map.cicatriz')} #{r.id}
                </div>
                <Field label={t('charts.movementType')} value={tv(r.tipoMovimento)} />
                <Field label={t('charts.unit')} value={tv(r.unidade)} />
                <Field label={t('charts.soil')} value={tv(r.soloEmbra)} />
                <Field label={t('charts.origin')} value={tv(r.matOrigem)} />
                <Field label={t('charts.slope')} value={r.declividade} />
                <Field label={t('charts.legend')} value={tv(r.legenda)} />
                <Field label={t('table.area')} value={num(r.area)} />
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
