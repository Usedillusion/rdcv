
// src/app/slice-simulator/page.tsx
import { SliceZone } from "@prismicio/react";
import { components } from "@/slices";

// The import path for the simulator depends on adapter version;
// some versions expose it under a /simulator or similar entry:
import { SliceSimulator } from "@slicemachine/adapter-next/simulator";

export default async function SliceSimulatorPage() {
  return (
    <SliceSimulator
      sliceZone={(props) => <SliceZone {...props} components={components} />}
    />
  );
}
``




