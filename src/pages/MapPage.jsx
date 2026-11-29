import petaIndonesiaSvg from "../assets/peta_indonesia.svg?raw";

export default function MapPage() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#d5e0e2] overflow-hidden px-4 sm:px-8">
      <div
        className="archival-map w-full max-w-7xl overflow-hidden"
        dangerouslySetInnerHTML={{ __html: petaIndonesiaSvg }}
      />
    </div>
  );
}