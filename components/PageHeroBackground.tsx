import WebThreads from "./WebThreads";

export default function PageHeroBackground() {
  return (
    <div className="page-hero-web-shell" aria-hidden="true">
      <WebThreads
        colors={["#38aef0", "#e5b634"]}
        coreColor="#fff0ad"
        backgroundColor="transparent"
        mouseInteraction={false}
        pulseOnClick={false}
      />
    </div>
  );
}
