import { Render } from "@designos/renderer-react";
import { reactComponents } from "./components";
import { openPageExample } from "./page";

export default function App() {
  return (
    <>
      <div className="example-ribbon"><span>DESIGNOS</span><span>React renderer · shared PageDocument</span></div>
      <Render data={openPageExample} components={reactComponents} />
    </>
  );
}
