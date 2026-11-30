import petaIndonesiaSvg from '../assets/peta_indonesia.svg?raw';

export default function MapView() {
  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-6">
      <div
        className="archival-map w-full overflow-hidden rounded-lg border border-brown/20"
        dangerouslySetInnerHTML={{ __html: petaIndonesiaSvg }}
      />
    </section>
  );
}