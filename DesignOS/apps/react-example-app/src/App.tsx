import type { PageDocument } from "@designos/core";
import { Render } from "@designos/renderer-react";
import { reactComponents } from "./components";
import openPageExampleJson from "../../shared-designos/openpage-page.json";

const openPageExample = openPageExampleJson as PageDocument;

export default function App() {
  return (
    <>
      <div className="example-ribbon"><span>DESIGNOS</span><span>React renderer · shared PageDocument</span></div>
      <Render data={openPageExample} components={reactComponents} />
    </>
  );
}
