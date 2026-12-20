import Image from "next/image";
import IPhoneFrame from "@/components/IPhoneFrame";
import Zoom from "@/components/Zoom";

type Point = { x: number; y: number };

// Real answer screen in the phone frame with numbered marks; screen readers skip the marks and read the numbered list beside it.
export default function AnswerShot({
  src,
  alt,
  width,
  height,
  points,
  zoomLabel,
  closeLabel,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  points: Point[];
  zoomLabel: string;
  closeLabel: string;
}) {
  return (
    <div className="shot">
      <Zoom label={zoomLabel} closeLabel={closeLabel} src={src} alt={alt} width={width} height={height}>
        <IPhoneFrame className="shot-frame">
          <span className="shot-picture">
            <Image src={src} alt="" width={width} height={height} />
            {points.map((p, i) => (
              <span key={i} className="shot-mark" aria-hidden="true" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                {i + 1}
              </span>
            ))}
          </span>
        </IPhoneFrame>
      </Zoom>
    </div>
  );
}
