import { ApodBanner } from "@/components/ApodBanner";
import { SpaceMap } from "@/components/SpaceMap";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <ApodBanner />
      <SpaceMap />
    </div>
  );
}
