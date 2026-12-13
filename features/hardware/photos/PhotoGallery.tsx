import Photo, { Credit } from "./Photo";
import { slugPhotos } from "@/lib/content/hardware/images";

export default function PhotoGallery({ slug }: { slug: string }) {
  const ids = slugPhotos[slug];
  if (!ids) return null;
  return (
    <div>
      <h2>Real fotosuratlar</h2>
      <div className="pgal">
        {ids.map((id) => (
          <figure key={id}>
            <div className="pimg"><Photo id={id} fit="contain" /></div>
            <figcaption><Credit id={id} /></figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
