
import {
  SliceSimulator,
  SliceSimulatorParams,
  getSlices,
} from "@slicemachine/adapter-next/simulator";
import { SliceZone } from "@prismicio/react";
import { components } from "@/slices";

export default async function SliceSimulatorPage({
  // Next 15: searchParams is a Promise
  searchParams,
}: SliceSimulatorParams & {
  searchParams: Promise<{ state?: string }>;
}) {
  const { state } = await searchParams;     // ✅ await in Next 15
  const slices = getSlices(state);          // simulator helper builds slices from state

  return (
    <SliceSimulator>
      <SliceZone slices={slices} components={components} />
    </SliceSimulator>
  );
}