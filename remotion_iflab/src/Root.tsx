import { Composition, Still } from "remotion";
import { Hook } from "./Hook";
import { Genes9 } from "./genes9/Genes9";
import { Genes9Thumb } from "./genes9/Thumb";
import genes9 from "../public/genes9/timeline.json";
import { Jjajang } from "./jjajang/Jjajang";
import jjajang from "../public/jjajang/timeline.json";
import { Ramen } from "./ramen/Ramen";
import ramen from "../public/ramen/timeline.json";
import { Amazon } from "./amazon/Amazon";
import { AmazonThumb } from "./amazon/Thumb";
import { Jamsil } from "./jamsil/Jamsil";
import { JamsilThumb } from "./jamsil/Thumb";
import { ProDemo } from "./kit/ProDemo";
import { Busan } from "./busan/Busan";
import { BusanThumb } from "./busan/Thumb";
import { Omakase } from "./omakase/Omakase";
import { OmakaseThumb } from "./omakase/Thumb";
import { Attract } from "./attract/Attract";
import { AttractThumb } from "./attract/Thumb";
import { Resolution } from "./resolution/Resolution";
import { ResolutionThumb } from "./resolution/Thumb";
import resolution from "../public/resolution/timeline.json";
import attract from "../public/attract/timeline.json";
import omakase from "../public/omakase/timeline.json";
import busan from "../public/busan/timeline.json";
import jamsil from "../public/jamsil/timeline.json";
import amazon from "../public/amazon/timeline.json";

export const RemotionRoot = () => {
  return (
    <>
      <Composition id="HookDemo" component={Hook} durationInFrames={192} fps={30} width={1080} height={1920} />
      <Composition id="Genes9" component={Genes9} durationInFrames={genes9.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Jjajang" component={Jjajang} durationInFrames={jjajang.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Ramen" component={Ramen} durationInFrames={ramen.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Amazon" component={Amazon} durationInFrames={amazon.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Jamsil" component={Jamsil} durationInFrames={jamsil.durationInFrames} fps={30} width={1080} height={1920} />
      <Composition id="Busan" component={Busan} durationInFrames={busan.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="BusanThumbV" component={BusanThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="BusanThumbH" component={BusanThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="Omakase" component={Omakase} durationInFrames={omakase.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="OmakaseThumbV" component={OmakaseThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="OmakaseThumbH" component={OmakaseThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="Attract" component={Attract} durationInFrames={attract.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="AttractThumbV" component={AttractThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="AttractThumbH" component={AttractThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="Resolution" component={Resolution} durationInFrames={resolution.durationInFrames} fps={30} width={1080} height={1920} />
      <Still id="ResolutionThumbV" component={ResolutionThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="ResolutionThumbH" component={ResolutionThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Composition id="ProDemo" component={ProDemo} durationInFrames={240} fps={30} width={1080} height={1920} />
      <Still id="JamsilThumbV" component={JamsilThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="JamsilThumbH" component={JamsilThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Still id="AmazonThumbV" component={AmazonThumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="AmazonThumbH" component={AmazonThumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
      <Still id="Genes9ThumbV" component={Genes9Thumb} defaultProps={{ variant: "v" as const }} width={1080} height={1920} />
      <Still id="Genes9ThumbH" component={Genes9Thumb} defaultProps={{ variant: "h" as const }} width={1280} height={720} />
    </>
  );
};
